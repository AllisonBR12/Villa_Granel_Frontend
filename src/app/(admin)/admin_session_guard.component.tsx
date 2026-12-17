'use client';

import type { ReactNode } from 'react';
import { mock_session_repository_instance } from '@/features/auth/infrastructure/mock_session.repository';
import { SessionGuard } from '@/features/auth/ui/session_guard.component';

// Guard de cliente para el grupo (admin): inyecta la instancia mock del repositorio de sesión y exige rol/permisos del panel.
export function AdminSessionGuard({ children }: { children: ReactNode }) {
  return (
    <SessionGuard
      repository={mock_session_repository_instance}
      required_role="admin"
      required_permission="panel:access"
    >
      {children}
    </SessionGuard>
  );
}
