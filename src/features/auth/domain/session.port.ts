import type { session } from './session.entity';

// Contrato (puerto) para acceso a sesión desde el dominio/application.
// La implementación real puede ser API/cookies; en FE hoy se usa mock para HU026.
export type session_repository = {
  // Obtiene la sesión actual si existe (o null si no hay sesión válida).
  get_session(): Promise<session | null>;
  // Intenta renovar el access; puede devolver sesión actualizada o null si ya no es posible.
  refresh_access(): Promise<session | null>;
  // Cierra la sesión (limpia storage/cookies en implementación) y deja al usuario sin sesión.
  close_session(): Promise<void>;
};
