import { z } from 'zod';
import type { location_catalog } from '../domain/location_catalog.entity';
import type { location_catalog_port } from '../domain/location_catalog.port';

// URL base por defecto del backend en desarrollo cuando no está definida NEXT_PUBLIC_API_URL.
const DEFAULT_API_URL = 'http://localhost:3000';

// Schema Zod del contrato de GET /api/v1/public/locations: valida en runtime la respuesta real
// en lugar de confiar en un `as` que TypeScript borra al compilar.
const location_catalog_schema = z.object({
  provinces: z.array(
    z.object({
      code: z.string(),
      name: z.string(),
      cantons: z.array(
        z.object({
          code: z.string(),
          name: z.string(),
          districts: z.array(
            z.object({
              code: z.string(),
              name: z.string(),
            }),
          ),
        }),
      ),
    }),
  ),
});

// Adaptador HTTP del puerto location_catalog_port: consulta el catálogo público real en la API.
export class http_location_catalog_repository implements location_catalog_port {
  private readonly base_url: string;

  // Permite inyectar la URL base en tests y limpia barras finales para evitar '//api/...'.
  constructor(
    api_url: string = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL,
  ) {
    this.base_url = api_url.replace(/\/+$/, '');
  }

  async get_catalog(): Promise<location_catalog> {
    let response: Response;

    // Solo la llamada de red va en este try/catch: fetch rechaza únicamente por fallo de red/CORS.
    try {
      // Corre en el navegador (desde un hook), por eso no se usa la opción `next` de Server Components.
      response = await fetch(`${this.base_url}/api/v1/public/locations`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
    } catch {
      throw new Error(
        'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
      );
    }

    if (!response.ok) {
      throw new Error(
        'No se pudo cargar el catálogo de ubicaciones. Intentá de nuevo.',
      );
    }

    // `.json()` puede fallar si un proxy devuelve HTML; se convierte en `null` antes de validar con Zod.
    const raw_body: unknown = await response.json().catch(() => null);
    const parsed = location_catalog_schema.safeParse(raw_body);
    if (!parsed.success) {
      throw new Error(
        'El catálogo de ubicaciones recibido no tiene el formato esperado.',
      );
    }

    return parsed.data;
  }
}
