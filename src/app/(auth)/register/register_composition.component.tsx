'use client';

import { RegisterForm } from '@/features/auth/ui/register_form.component';
import { http_registration_repository } from '@/features/auth/infrastructure/http_registration.repository';
import { http_location_catalog_repository } from '@/features/locations/infrastructure/http_location_catalog.repository';

// Raíz de composición en el navegador: vive en `src/app` (donde está permitido conocer infraestructura)
// y es Client Component porque page.tsx (Server Component) no puede pasar instancias de clases
// con métodos como props a componentes cliente (React solo serializa objetos planos en RSC).
// Las instancias son singletons de módulo para conservar referencia estable entre renders
// y evitar que el useEffect de carga del catálogo se dispare en cada render.
const locations_repository = new http_location_catalog_repository();
const registration_repository = new http_registration_repository();

export function RegisterComposition() {
  return (
    <RegisterForm
      locations_repository={locations_repository}
      registration_repository={registration_repository}
    />
  );
}
