'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { session } from '../domain/session.entity';
import { can_access_route, is_session_active } from '../domain/session.policy';
import type { session_repository } from '../domain/session.port';

// Estados del guard: verificando sesión, acceso permitido o denegado (con redirección).
type session_guard_status = 'checking' | 'allowed' | 'denied';

// Parámetros del hook: repositorio de sesión + reglas de ruta + ritmo de refresh y destino de login.
type use_session_guard_params = {
  // Puerto de sesión (mock o real) que provee get/refresh/close.
  repository: session_repository;
  // Rol requerido para permitir la ruta (opcional).
  required_role?: string;
  // Permiso requerido para permitir la ruta (opcional).
  required_permission?: string;
  // Intervalo de refresco silencioso del access (por defecto 15 min, HU026).
  refresh_interval_ms?: number;
  // Ruta a donde redirigir si no hay sesión o no tiene permisos.
  login_path?: string;
};

// Hook de aplicación (HU026): protege rutas del panel verificando sesión, rol y permiso,
// e intenta refrescar el access cada refresh_interval_ms. Redirige a login si corresponde.
export function useSessionGuard({
  repository,
  required_role,
  required_permission,
  refresh_interval_ms = 15 * 60 * 1000,
  login_path = '/login',
}: use_session_guard_params) {
  const router = useRouter();
  // Estado visible para la UI (loading/permitido/denegado).
  const [status, set_status] = useState<session_guard_status>('checking');
  // Sesión validada; se expone por si la UI la necesita (nombre, etc.).
  const [current_session, set_current_session] = useState<session | null>(null);
  // Evita redirecciones múltiples si hay varias evaluaciones seguidas.
  const redirected = useRef(false);
  // Mantiene referencia estable del repo sin re-disparar efectos innecesarios.
  const repository_ref = useRef(repository);

  // Actualiza la referencia del repositorio cuando cambia (ej. instancia distinta).
  useEffect(() => {
    repository_ref.current = repository;
  }, [repository]);

  useEffect(() => {
    // Bandera para ignorar respuestas tardías si el componente ya se desmontó.
    let active = true;

    // Maneja denegación: opcionalmente cierra sesión y redirige a login una sola vez.
    const deny = async (close_session: boolean) => {
      if (redirected.current) return;
      redirected.current = true;
      if (close_session) await repository_ref.current.close_session();
      if (!active) return;
      set_current_session(null);
      set_status('denied');
      router.replace(login_path);
    };

    // Evalúa una sesión candidata contra reglas de actividad y permisos de ruta.
    const evaluate = async (session_value: session | null) => {
      // Sin sesión o expirada por tiempo total: cerrar y mandar a login.
      if (!session_value || !is_session_active(session_value)) {
        await deny(true);
        return;
      }
      // Verifica rol/permisos requeridos para esta ruta.
      const allowed = can_access_route(session_value, {
        role: required_role,
        permission: required_permission,
      });
      if (!allowed) {
        // No cerrar sesión por falta de permiso; solo denegar acceso a esta ruta.
        await deny(false);
        return;
      }
      if (!active) return;
      set_current_session(session_value);
      set_status('allowed');
    };

    // Primera carga: obtener sesión actual y evaluar.
    void repository_ref.current.get_session().then(evaluate);

    // Refresh periódico: intenta renovar access y re-evalúa; si falla, evaluate manejará deny.
    const interval_id = window.setInterval(async () => {
      const refreshed = await repository_ref.current.refresh_access();
      await evaluate(refreshed);
    }, refresh_interval_ms);

    // Limpieza al desmontar: evita setState y limpia intervalo.
    return () => {
      active = false;
      window.clearInterval(interval_id);
    };
  }, [
    login_path,
    refresh_interval_ms,
    required_permission,
    required_role,
    router,
  ]);

  // Expone estado y sesión actual para que la UI muestre loading o contenido protegido.
  return { status, session: current_session };
}
