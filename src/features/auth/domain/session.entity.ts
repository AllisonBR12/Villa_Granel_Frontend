export type user_role = string;
export type user_permission = string;

export type session = {
  user_id: string;
  role: user_role;
  permissions: user_permission[];
  access_expires_at: string; // ISO, se renueva cada 15 min
  session_expires_at: string; // ISO, máximo 7 días
};
