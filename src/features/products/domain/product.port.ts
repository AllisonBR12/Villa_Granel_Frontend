import type { home_catalog_response } from './product.entity';

// Puerto de portada (HU043): abstrae el origen de los productos hasta que HU049 implemente la API.
export interface home_catalog_port {
  // Devuelve la respuesta validada con el contrato propuesto en docs/contrato_api_portada.md.
  get_home_catalog(): Promise<home_catalog_response>;
}
