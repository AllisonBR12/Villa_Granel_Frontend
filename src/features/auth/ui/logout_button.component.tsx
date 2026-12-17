'use client';

import { useRouter } from 'next/navigation';
import type { session_repository } from '../domain/session.port';
import { Button } from '@/shared/ui/button.component';

// Props del botón de cierre: permite inyectar el repo y personalizar la ruta post-logout.
type logout_button_props = {
  // Puerto de sesión para cerrar la sesión actual (mock o real).
  repository: session_repository;
  // Ruta a la que se navega después de cerrar sesión (por defecto /login).
  login_path?: string;
};

// Botón de UI (HU026): cierra la sesión vía repositorio y redirige al login.
export function LogoutButton({
  repository,
  login_path = '/login',
}: logout_button_props) {
  const router = useRouter();

  // Cierra sesión en el lado cliente/repo y reemplaza la navegación para no volver al panel con back.
  const handle_logout = async () => {
    await repository.close_session();
    router.replace(login_path);
  };

  return (
    <Button variant="secondary" onClick={() => void handle_logout()}>
      Cerrar sesión
    </Button>
  );
}
