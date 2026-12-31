// Datos de negocio necesarios para registrar un cliente en el backend (HU027).
// No incluye campos exclusivos del formulario como password_confirm, province_id o canton_id.
export type register_client_input = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password: string;
  // Código oficial de distrito de 5 dígitos (en UI llega desde el select district_id).
  district_code: string;
  // Señas o detalle libre de la dirección (en UI proviene de address_detail).
  signals: string;
  // Consentimiento explícito de tratamiento de datos (la API exige true).
  accepted_data_treatment: boolean;
  // Versión del texto de política aceptado; si no se informa, el adaptador usa la vigente.
  consent_version?: string;
};

// Resultado público que devuelve POST /api/v1/public/auth/register (201).
// consent_at viaja como string ISO en JSON; no se devuelven tokens ni hashes.
export type registered_client = {
  id: number;
  email: string;
  consent_at: string;
  consent_version: string;
  address_id: number;
  district_code: string;
  signals: string;
  is_default: boolean;
};

// Error puntual por campo reportado por el backend en `details` (status 422).
export type registration_field_error = {
  field: string;
  message: string;
};

// Error de dominio del alta de cliente: normaliza fallos HTTP/red para que la UI
// no tenga que parsear JSON ni adivinar códigos de estado.
// field_errors SIEMPRE es un array (la API manda details: null en 409 y 500).
export class registration_error extends Error {
  readonly code: string;
  readonly status: number;
  readonly field_errors: registration_field_error[];

  constructor(
    code: string,
    message: string,
    status: number,
    field_errors: registration_field_error[] = [],
  ) {
    super(message);
    this.name = 'registration_error';
    this.code = code;
    this.status = status;
    this.field_errors = field_errors;
  }
}
