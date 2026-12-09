import { describe, expect, it } from 'vitest';
import { get_api_error_message } from '@/shared/api/get_api_error_message.util';

describe('get_api_error_message', () => {
  it('returns string errors', () => {
    expect(get_api_error_message('Error de prueba')).toBe('Error de prueba');
  });

  it('maps network failures', () => {
    expect(get_api_error_message(new Error('Failed to fetch'))).toBe(
      'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
    );
  });

  it('returns Error message when present', () => {
    expect(get_api_error_message(new Error('Algo falló'))).toBe('Algo falló');
  });

  it('maps status codes to clear messages', () => {
    expect(get_api_error_message({ status: 400, message: 'Bad Request' })).toBe(
      'Los datos enviados no son válidos. Revisalos e intentá de nuevo.',
    );
    expect(
      get_api_error_message({ status: 401, message: 'Unauthorized' }),
    ).toBe('Tu sesión expiró o no es válida. Iniciá sesión de nuevo.');
    expect(get_api_error_message({ status: 403, message: 'Forbidden' })).toBe(
      'No tenés permisos para realizar esta acción.',
    );
    expect(get_api_error_message({ status: 404, message: 'Not Found' })).toBe(
      'No se encontró el recurso solicitado.',
    );
    expect(
      get_api_error_message({ status: 500, message: 'Internal Server Error' }),
    ).toBe('Ocurrió un error en el servidor. Intentá de nuevo más tarde.');
  });

  it('returns object message when no status mapping applies', () => {
    expect(get_api_error_message({ message: 'Mensaje de negocio' })).toBe(
      'Mensaje de negocio',
    );
  });

  it('returns fallback for unknown errors', () => {
    expect(get_api_error_message(null)).toBe(
      'Ocurrió un error inesperado. Intentá de nuevo.',
    );
    expect(get_api_error_message(undefined)).toBe(
      'Ocurrió un error inesperado. Intentá de nuevo.',
    );
  });
});
