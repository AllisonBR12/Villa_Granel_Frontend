import { afterEach, describe, expect, it, vi } from 'vitest';
import { http_location_catalog_repository } from '@/features/locations/infrastructure/http_location_catalog.repository';

const catalog_payload = {
  provinces: [
    {
      code: '1',
      name: 'San José',
      cantons: [
        {
          code: '101',
          name: 'San José',
          districts: [{ code: '10101', name: 'Carmen' }],
        },
      ],
    },
  ],
};

describe('http_location_catalog_repository', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests public locations endpoint (without double slash) and validates 200 response with Zod', async () => {
    const fetch_mock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => catalog_payload,
    });
    vi.stubGlobal('fetch', fetch_mock);

    const repository = new http_location_catalog_repository(
      'http://localhost:3000/',
    );
    const catalog = await repository.get_catalog();

    expect(fetch_mock).toHaveBeenCalledWith(
      'http://localhost:3000/api/v1/public/locations',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(catalog).toEqual(catalog_payload);
  });

  it('uses NEXT_PUBLIC_API_URL env or localhost fallback when constructor arg omitted', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://env-api:4000/');
    const fetch_mock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ provinces: [] }),
    });
    vi.stubGlobal('fetch', fetch_mock);

    await new http_location_catalog_repository().get_catalog();
    expect(fetch_mock).toHaveBeenCalledWith(
      'http://env-api:4000/api/v1/public/locations',
      expect.any(Object),
    );
  });

  it('throws a friendly Spanish error when HTTP status is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );

    await expect(
      new http_location_catalog_repository('http://api.test').get_catalog(),
    ).rejects.toThrow(
      'No se pudo cargar el catálogo de ubicaciones. Intentá de nuevo.',
    );
  });

  it('rejects malformed payloads via Zod boundary validation instead of blind casting', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ provinces: [{ code: 1, name: 'Mal' }] }),
      }),
    );

    await expect(
      new http_location_catalog_repository('http://api.test').get_catalog(),
    ).rejects.toThrow(
      'El catálogo de ubicaciones recibido no tiene el formato esperado.',
    );
  });

  it('throws format error if body is not parseable JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError('Unexpected token');
        },
      }),
    );

    await expect(
      new http_location_catalog_repository('http://api.test').get_catalog(),
    ).rejects.toThrow('formato esperado');
  });

  it('maps network/CORS rejection to a connection error message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Load failed')),
    );

    await expect(
      new http_location_catalog_repository('http://api.test').get_catalog(),
    ).rejects.toThrow(
      'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
    );
  });
});
