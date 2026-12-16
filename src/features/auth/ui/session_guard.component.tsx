'use client';

import type { ReactNode } from 'react';
import { useSessionGuard } from '../application/use_session_guard.hook';
import type { session_repository } from '../domain/session.port';

type session_guard_props = {
  children: ReactNode;
  repository: session_repository;
  required_role?: string;
  required_permission?: string;
};

export function SessionGuard({
  children,
  repository,
  required_role,
  required_permission,
}: session_guard_props) {
  const { status } = useSessionGuard({
    repository,
    required_role,
    required_permission,
  });

  if (status !== 'allowed') {
    return (
      <main className="flex min-h-dvh items-center justify-center p-4">
        <p className="font-sans text-sm text-[#1B2B22]/80">
          Verificando sesión...
        </p>
      </main>
    );
  }

  return <>{children}</>;
}
