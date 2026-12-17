'use client';

import { mock_session_repository_instance } from '@/features/auth/infrastructure/mock_session.repository';
import { LogoutButton } from '@/features/auth/ui/logout_button.component';

// Contenido cliente del panel: muestra estado básico y expone cierre de sesión usando el repo mock compartido.
export function PanelPageContent() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-8">
        <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
          Administración
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#1B4D3E] sm:text-4xl">
          Panel
        </h1>
        <p className="mt-2 font-sans text-sm text-[#1B2B22]/80">
          Sesión activa.
        </p>
        {/* Logout usa el mismo repositorio mock que el guard para cerrar sesión de forma consistente. */}
        <div className="mt-6">
          <LogoutButton repository={mock_session_repository_instance} />
        </div>
      </div>
    </main>
  );
}
