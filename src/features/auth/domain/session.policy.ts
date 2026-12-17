import type { session, user_permission, user_role } from './session.entity';

// Ventana de renovación del access (HU026): cada ~15 minutos se intenta refrescar de forma silenciosa.
export const ACCESS_TTL_MINUTES = 15;
// Límite máximo de sesión activa antes de exigir login de nuevo (HU026).
export const SESSION_MAX_DAYS = 7;

// Indica si el access ya venció respecto a "now"; se usa para decidir refresco.
export function is_access_expired(
  current_session: session,
  now: Date = new Date(),
): boolean {
  return now.getTime() >= new Date(current_session.access_expires_at).getTime();
}

// Indica si la sesión alcanzó su expiración total (7 días); al cumplirse se cierra el acceso.
export function is_session_expired(
  current_session: session,
  now: Date = new Date(),
): boolean {
  return (
    now.getTime() >= new Date(current_session.session_expires_at).getTime()
  );
}

// Sesión activa = no expirada por tiempo total. No implica que el access no esté vencido (eso va aparte).
export function is_session_active(
  current_session: session,
  now: Date = new Date(),
): boolean {
  return !is_session_expired(current_session, now);
}

// Decide si una ruta se puede acceder: requiere sesión existente, activa, y coincide rol/permisos si se piden.
// Se usa en guards del panel (HU026) para proteger por rol y permiso.
export function can_access_route(
  current_session: session | null,
  required: { role?: user_role; permission?: user_permission },
  now: Date = new Date(),
): boolean {
  // Sin sesión cargada o ya expirada por tiempo total: denegar acceso.
  if (!current_session) return false;
  if (!is_session_active(current_session, now)) return false;
  // Si la ruta exige un rol específico, debe coincidir exactamente.
  if (required.role && current_session.role !== required.role) return false;
  // Si exige un permiso, debe estar en la lista de permisos de la sesión.
  if (
    required.permission &&
    !current_session.permissions.includes(required.permission)
  )
    return false;
  return true;
}
