'use client';

import type { ReactNode } from 'react';
import { useSessionGuard } from '../application/use_session_guard.hook';
import type { session_repository } from '../domain/session.port';

// Props del guard de UI: recibe el repo de sesión y reglas opcionales de rol/permisos (HU026).
type session_guard_props = {
  // Contenido protegido que solo se renderiza cuando el guard permite el acceso.
  children: ReactNode;
  // Implementación del puerto de sesión (mock o real) inyectada desde el layout/composición.
  repository: session_repository;
  // Rol requerido para acceder al bloque protegido (opcional).
  required_role?: string;
  // Permiso requerido para acceder al bloque protegido (opcional).
  required_permission?: string;
};

// Componente de UI que envuelve rutas/paneles: mientras verifica muestra loading; si no permite, el hook redirige.
export function SessionGuard({
  children,
  repository,
  required_role,
  required_permission,
}: session_guard_props) {
  // Lee estado del guard desde la capa application (hook); la UI solo decide qué mostrar.
  const { status } = useSessionGuard({
    repository,
    required_role,
    required_permission,
  });

  // Mientras no esté permitido, se muestra un estado neutro (el hook ya maneja redirección a login si aplica).
  if (status !== 'allowed') {
    return (
      <main className="flex min-h-dvh items-center justify-center p-4">
        <p className="font-sans text-sm text-[#1B2B22]/80">
          Verificando sesión...
        </p>
      </main>
    );
  }

  // Acceso permitido: renderiza el contenido protegido (panel/admin routes).
  return <>{children}</>;
}
