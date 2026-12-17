import type { ReactNode } from 'react';
import { AdminSessionGuard } from './admin_session_guard.component';

// Desactiva navegación instantánea para este segmento (comportamiento configurado en el layout del grupo admin).
export const instant = false;

// Layout del grupo (admin): envuelve todas las rutas del panel con el guard de sesión/rol.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminSessionGuard>{children}</AdminSessionGuard>;
}
