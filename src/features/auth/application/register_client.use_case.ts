import type {
  register_client_input,
  registered_client,
} from '../domain/registration.entity';
import type { registration_port } from '../domain/registration.port';

// Caso de uso de alta de cliente: normaliza los textos de negocio antes de pasarlos al puerto.
// Misma regla que client_registration del BE (email en minúsculas, espacios exteriores fuera).
export async function register_client(
  repository: registration_port,
  input: register_client_input,
): Promise<registered_client> {
  return repository.register_client({
    ...input,
    first_name: input.first_name.trim(),
    last_name: input.last_name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    district_code: input.district_code.trim(),
    signals: input.signals.trim(),
    // La contraseña NO se recorta ni se modifica: un espacio puede ser parte de la clave real.
    password: input.password,
  });
}
