'use client';

import { useRouter } from 'next/navigation';
import type { session_repository } from '../domain/session.port';
import { Button } from '@/shared/ui/button.component';

type logout_button_props = {
  repository: session_repository;
  login_path?: string;
};

export function LogoutButton({
  repository,
  login_path = '/login',
}: logout_button_props) {
  const router = useRouter();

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
