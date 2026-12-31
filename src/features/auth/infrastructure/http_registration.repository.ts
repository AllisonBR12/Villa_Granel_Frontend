import { z } from 'zod';
import {
  registration_error,
  type register_client_input,
  type registered_client,
} from '../domain/registration.entity';
import type { registration_port } from '../domain/registration.port';

// Versión vigente del texto de política de privacidad mostrado junto al checkbox de consentimiento.
// Coincide con DEFAULT_CONSENT_VERSION del backend (debe ser de 1 a 20 caracteres).
const DEFAULT_CONSENT_VERSION = '1.0';

const DEFAULT_API_URL = 'http://localhost:3000';

// Schema Zod del 201: valida la respuesta real antes de entregarla a dominio/application.
const registered_client_schema = z.object({
  id: z.number(),
  email: z.string(),
  consent_at: z.string(),
  consent_version: z.string(),
  address_id: z.number(),
  district_code: z.string(),
  signals: z.string(),
  is_default: z.boolean(),
});

// Schema tolerante del envelope de error de Nest (`all_exceptions_filter`).
const api_error_body_schema = z.object({
  code: z.string().optional(),
  message: z.string().optional(),
  details: z.unknown().optional(),
});

// Schema de `details` cuando hay errores por campo (422). En 409 y 500 la API manda null,
// por eso siempre se usa con safeParse y fallback a [].
const field_errors_schema = z.array(
  z.object({
    field: z.string(),
    message: z.string(),
  }),
);

// Mensajes en español para respuestas sin `message` útil (por ejemplo un 502 HTML de un proxy).
function default_message_for_status(status: number): string {
  if (status === 409) return 'Ya existe una cuenta con ese correo electrónico.';
  if (status === 422) return 'Revisá los datos ingresados e intentá de nuevo.';
  if (status === 429) {
    return 'Demasiados intentos. Esperá un momento e intentá de nuevo.';
  }
  if (status >= 500) {
    return 'Ocurrió un error en el servidor. Intentá de nuevo más tarde.';
  }
  return 'No pudimos crear la cuenta. Intentá de nuevo.';
}

// Adaptador HTTP del puerto registration_port para POST /api/v1/public/auth/register.
// Traduce status HTTP + JSON a `registered_client` o a un `registration_error` tipado.
export class http_registration_repository implements registration_port {
  private readonly base_url: string;

  constructor(
    api_url: string = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL,
  ) {
    this.base_url = api_url.replace(/\/+$/, '');
  }

  async register_client(
    input: register_client_input,
  ): Promise<registered_client> {
    // Lista blanca explícita: nunca se hace spread de los valores del formulario.
    // Así password_confirm, province_id y canton_id jamás viajan al backend.
    const body = {
      first_name: input.first_name,
      last_name: input.last_name,
      email: input.email,
      phone: input.phone,
      password: input.password,
      district_code: input.district_code,
      signals: input.signals,
      accepted_data_treatment: input.accepted_data_treatment,
      consent_version: input.consent_version ?? DEFAULT_CONSENT_VERSION,
    };

    let response: Response;
    // El catch de red queda aislado: si estuviera envolviendo también los throws de negocio,
    // un 409 o 422 terminaría reportado falsamente como "sin conexión".
    try {
      response = await fetch(`${this.base_url}/api/v1/public/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
      });
    } catch {
      throw new registration_error(
        'NETWORK_ERROR',
        'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
        0,
      );
    }

    if (!response.ok) {
      const raw_error: unknown = await response.json().catch(() => null);
      const parsed_error = api_error_body_schema.safeParse(raw_error);
      const error_body = parsed_error.success ? parsed_error.data : undefined;

      // Si `details` es null (409/500) o no tiene la forma esperada, devolvemos [].
      const parsed_details = field_errors_schema.safeParse(error_body?.details);
      const field_errors = parsed_details.success ? parsed_details.data : [];

      const message = error_body?.message?.trim()
        ? error_body.message
        : default_message_for_status(response.status);
      const code = error_body?.code ?? `HTTP_${response.status}`;

      throw new registration_error(
        code,
        message,
        response.status,
        field_errors,
      );
    }

    const raw_success: unknown = await response.json().catch(() => null);
    const parsed_success = registered_client_schema.safeParse(raw_success);
    if (!parsed_success.success) {
      throw new registration_error(
        'INVALID_RESPONSE',
        'La respuesta del servidor no tiene el formato esperado.',
        response.status,
      );
    }

    return parsed_success.data;
  }
}
