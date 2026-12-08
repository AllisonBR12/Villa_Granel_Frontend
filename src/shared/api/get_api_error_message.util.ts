type api_error_shape = {
  status?: number;
  message?: string;
};

function is_api_error_shape(value: unknown): value is api_error_shape {
  return typeof value === 'object' && value !== null;
}

export function get_api_error_message(error: unknown): string {
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }

  if (error instanceof Error) {
    if (error.message === 'Failed to fetch') {
      return 'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.';
    }
    if (error.message.trim().length > 0) {
      return error.message;
    }
  }

  if (is_api_error_shape(error)) {
    const status = typeof error.status === 'number' ? error.status : undefined;

    if (status === 400)
      return 'Los datos enviados no son válidos. Revisalos e intentá de nuevo.';
    if (status === 401)
      return 'Tu sesión expiró o no es válida. Iniciá sesión de nuevo.';
    if (status === 403) return 'No tenés permisos para realizar esta acción.';
    if (status === 404) return 'No se encontró el recurso solicitado.';
    if (status !== undefined && status >= 500) {
      return 'Ocurrió un error en el servidor. Intentá de nuevo más tarde.';
    }

    if (typeof error.message === 'string' && error.message.trim().length > 0) {
      return error.message;
    }
  }

  return 'Ocurrió un error inesperado. Intentá de nuevo.';
}
