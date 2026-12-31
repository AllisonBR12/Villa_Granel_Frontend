import type { location_catalog } from './location_catalog.entity';

// Puerto del catálogo público de ubicaciones: abstrae de dónde salen (HTTP real, mock o cache).
// `application` depende solo de este contrato, nunca de fetch ni de URLs concretas.
export type location_catalog_port = {
  get_catalog(): Promise<location_catalog>;
};
