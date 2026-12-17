// Datos mínimos requeridos para considerar el perfil del cliente completo en el front.
// Se usan en flujos como checkout y en la pantalla "Completar perfil" (HU023).
export type profile_completion_data = {
  // Teléfono de contacto del usuario; se exige no vacío (después de recortar espacios).
  phone: string | null;
  // Marca temporal de consentimiento de tratamiento de datos; si existe, cuenta como aceptado.
  data_consent_at: string | null;
  // Versión del aviso/consentimiento aceptado (útil para auditoría futura; puede ser null en mocks).
  data_consent_version: string | null;
  // Momento en que el perfil quedó marcado como completo (no se usa en esta regla, pero forma parte del modelo).
  profile_completed_at: string | null;
};

// Regla de negocio: el perfil está completo solo si hay teléfono y se registró consentimiento.
// Nota: no valida formato de teléfono aquí; eso se hace en validación de formularios (Zod) en la UI.
export function is_profile_complete(data: profile_completion_data): boolean {
  return Boolean(data.phone?.trim()) && Boolean(data.data_consent_at);
}
