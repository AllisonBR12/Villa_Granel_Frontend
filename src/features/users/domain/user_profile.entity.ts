// Perfil de usuario tal como lo consume el front (HU024): campos editables en Mi Perfil.
// Mantenerlo alineado con el contrato de API cuando exista (sin incluir secretos).
export type user_profile = {
  // Identificador interno del usuario (viene del backend; no se edita desde el form).
  id: number;
  // Nombre de pila del cliente.
  first_name: string;
  // Apellidos del cliente.
  last_name: string;
  // Teléfono de contacto; puede ser null si aún no se completó el perfil.
  phone: string | null;
  // Correo electrónico asociado a la cuenta.
  email: string;
};
