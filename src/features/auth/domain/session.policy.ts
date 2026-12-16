import type { session, user_permission, user_role } from './session.entity';

export const ACCESS_TTL_MINUTES = 15;
export const SESSION_MAX_DAYS = 7;

export function is_access_expired(
  current_session: session,
  now: Date = new Date(),
): boolean {
  return now.getTime() >= new Date(current_session.access_expires_at).getTime();
}

export function is_session_expired(
  current_session: session,
  now: Date = new Date(),
): boolean {
  return (
    now.getTime() >= new Date(current_session.session_expires_at).getTime()
  );
}

export function is_session_active(
  current_session: session,
  now: Date = new Date(),
): boolean {
  return !is_session_expired(current_session, now);
}

export function can_access_route(
  current_session: session | null,
  required: { role?: user_role; permission?: user_permission },
  now: Date = new Date(),
): boolean {
  if (!current_session) return false;
  if (!is_session_active(current_session, now)) return false;
  if (required.role && current_session.role !== required.role) return false;
  if (
    required.permission &&
    !current_session.permissions.includes(required.permission)
  )
    return false;
  return true;
}
