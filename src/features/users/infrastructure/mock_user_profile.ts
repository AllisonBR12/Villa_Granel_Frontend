import type { user_profile } from '../domain/user_profile.entity';

// Datos mock del perfil para desarrollo/UI (HU024) hasta que exista el endpoint real.
// La UI debe recibir este objeto por props; no se importa desde componentes de capa ui (ver reglas).
export const MOCK_USER_PROFILE: user_profile = {
  id: 1,
  first_name: 'María',
  last_name: 'Rodríguez',
  phone: '8888-8888',
  email: 'maria.rodriguez@gmail.com',
};
