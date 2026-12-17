// Rol del usuario en sesión (string para permitir valores del backend/mock sin acoplarse a un enum fijo).
export type user_role = string;
// Permiso puntual asignado al usuario (p. ej. "panel:access") para proteger rutas/acciones en el front.
export type user_permission = string;

// Sesión autenticada mínima que consume el front (HU026): tiempos en ISO para poder comparar fácil en JS.
// El access se renueva periódicamente; la sesión total expira al cumplir el máximo (7 días).
export type session = {
  // Identificador del usuario dueño de la sesión.
  user_id: string;
  // Rol principal usado para reglas de acceso (ej. admin).
  role: user_role;
  // Lista de permisos habilitados para habilitar/denegar acciones y rutas protegidas.
  permissions: user_permission[];
  // Fecha/hora ISO de expiración del access token; el guard intenta refrescar antes/después según lógica.
  access_expires_at: string; // ISO, se renueva cada 15 min
  // Fecha/hora ISO de expiración total de la sesión; al vencer se fuerza cierre/login.
  session_expires_at: string; // ISO, máximo 7 días
};
