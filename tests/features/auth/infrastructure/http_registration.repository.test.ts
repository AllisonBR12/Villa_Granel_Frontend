import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  registration_error,
  type register_client_input,
} from '@/features/auth/domain/registration.entity';
import { http_registration_repository } from '@/features/auth/infrastructure/http_registration.repository';

const base_input: register_client_input = {
  first_name: 'Ana',
  last_name: 'Pérez',
  email: 'ana@correo.com',
  phone: '88888888',
  password: 'ClaveSegura1',
  district_code: '10101',
  signals: 'Casa verde, portón celeste',
  accepted_data_treatment: true,
};

const success_body = {
  id: 7,
  email: 'ana@correo.com',
  consent_at: '2026-12-30T12:00:00.000Z',
  consent_version: '1.0',
  address_id: 3,
  district_code: '10101',
  signals: 'Casa verde, portón celeste',
  is_default: true,
};

// Captura el rechazo esperado y verifica que sea un registration_error tipado.
async function capture_registration_error(
  promise: Promise<unknown>,
): Promise<registration_error> {
  try {
    await promise;
    throw new Error('Se esperaba que la promesa fuera rechazada.');
  } catch (error) {
    expect(error).toBeInstanceOf(registration_error);
    return error as registration_error;
  }
}

describe('http_registration_repository', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends explicit allow-listed JSON body and maps 201 response', async () => {
    const fetch_mock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => success_body,
    });
    vi.stubGlobal('fetch', fetch_mock);

    // Pasamos campos extra a propósito (simulando valores sucios) para probar whitelist.
    const input_with_extra = {
      ...base_input,
      password: ' Clave con espacio ',
      password_confirm: ' Clave con espacio ',
      province_id: '1',
    };
    const repository = new http_registration_repository('http://api.test/');
    const result = await repository.register_client(input_with_extra);

    expect(result).toEqual(success_body);
    expect(fetch_mock).toHaveBeenCalledTimes(1);
    const [url, init] = fetch_mock.mock.calls[0] as [
      string,
      { method: string; headers: Record<string, string>; body: string },
    ];
    expect(url).toBe('http://api.test/api/v1/public/auth/register');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual({
      ...base_input,
      password: ' Clave con espacio ',
      consent_version: '1.0',
    });
  });

  it('respects explicit consent_version when provided', async () => {
    const fetch_mock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        ...success_body,
        consent_version: '2.0',
      }),
    });
    vi.stubGlobal('fetch', fetch_mock);

    await new http_registration_repository('http://api.test').register_client({
      ...base_input,
      consent_version: '2.0',
    });

    const [, init] = fetch_mock.mock.calls[0] as [string, { body: string }];
    expect(JSON.parse(init.body).consent_version).toBe('2.0');
  });

  it('maps 409 with details: null to registration_error with empty field_errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        json: async () => ({
          statusCode: 409,
          code: 'EMAIL_ALREADY_REGISTERED',
          message: 'Ya existe una cuenta con ese correo electrónico.',
          details: null,
        }),
      }),
    );

    const error = await capture_registration_error(
      new http_registration_repository('http://api.test').register_client(
        base_input,
      ),
    );

    expect(error.code).toBe('EMAIL_ALREADY_REGISTERED');
    expect(error.status).toBe(409);
    expect(error.message).toBe(
      'Ya existe una cuenta con ese correo electrónico.',
    );
    expect(error.field_errors).toEqual([]);
  });

  it('maps 422 details array into typed field_errors', async () => {
    const details = [
      { field: 'district_code', message: 'El distrito no está disponible.' },
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 422,
        json: async () => ({
          statusCode: 422,
          code: 'VALIDATION_ERROR',
          message: 'Datos de entrada inválidos.',
          details,
        }),
      }),
    );

    const error = await capture_registration_error(
      new http_registration_repository('http://api.test').register_client(
        base_input,
      ),
    );

    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.status).toBe(422);
    expect(error.field_errors).toEqual(details);
  });

  it('handles non-JSON HTML error responses with Spanish fallback messages per status', async () => {
    const cases: [number, string][] = [
      [409, 'Ya existe una cuenta con ese correo electrónico.'],
      [422, 'Revisá los datos ingresados e intentá de nuevo.'],
      [429, 'Demasiados intentos. Esperá un momento e intentá de nuevo.'],
      [500, 'Ocurrió un error en el servidor. Intentá de nuevo más tarde.'],
      [503, 'Ocurrió un error en el servidor. Intentá de nuevo más tarde.'],
      [418, 'No pudimos crear la cuenta. Intentá de nuevo.'],
    ];

    for (const [status, expected_message] of cases) {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: false,
          status,
          json: async () => {
            throw new SyntaxError('HTML response');
          },
        }),
      );

      const error = await capture_registration_error(
        new http_registration_repository('http://api.test').register_client(
          base_input,
        ),
      );
      expect(error.status).toBe(status);
      expect(error.code).toBe(`HTTP_${status}`);
      expect(error.message).toBe(expected_message);
      expect(error.field_errors).toEqual([]);
    }
  });

  it('prefers backend message over fallback when body JSON is valid but details malformed', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({
          message: 'Error propio del servidor.',
          details: 'no-es-un-array',
        }),
      }),
    );

    const error = await capture_registration_error(
      new http_registration_repository('http://api.test').register_client(
        base_input,
      ),
    );
    expect(error.code).toBe('HTTP_500');
    expect(error.message).toBe('Error propio del servidor.');
    expect(error.field_errors).toEqual([]);
  });

  it('throws INVALID_RESPONSE when 201 body does not match schema', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => ({ id: 'no-numero' }),
      }),
    );

    const error = await capture_registration_error(
      new http_registration_repository('http://api.test').register_client(
        base_input,
      ),
    );
    expect(error.code).toBe('INVALID_RESPONSE');
    expect(error.field_errors).toEqual([]);
  });

  it('maps fetch network rejection to NETWORK_ERROR without converting domain errors into it', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
    );

    const error = await capture_registration_error(
      new http_registration_repository('http://api.test').register_client(
        base_input,
      ),
    );
    expect(error.code).toBe('NETWORK_ERROR');
    expect(error.status).toBe(0);
    expect(error.message).toContain('No se pudo conectar');
  });
});
