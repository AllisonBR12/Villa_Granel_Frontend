import type { ReactNode } from 'react';
import { AdminSessionGuard } from './admin_session_guard.component';

export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminSessionGuard>{children}</AdminSessionGuard>;
}
