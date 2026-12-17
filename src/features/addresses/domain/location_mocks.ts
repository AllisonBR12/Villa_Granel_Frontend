// Tipos de ubicación usados en el formulario de dirección (HU021/HU025) con datos mock en el front.
// Cuando exista API real, estos IDs/nombres deben venir del backend o de un catálogo compartido.

// Provincia de Costa Rica en el catálogo mock.
export type province = { id: string; name: string };
// Cantón perteneciente a una provincia (relación por province_id).
export type canton = { id: string; province_id: string; name: string };
// Distrito perteneciente a un cantón (relación por canton_id).
export type district = { id: string; canton_id: string; name: string };

// Lista mock de provincias disponibles en los selects del front.
export const PROVINCES: province[] = [
  { id: 'san-jose', name: 'San José' },
  { id: 'alajuela', name: 'Alajuela' },
  { id: 'cartago', name: 'Cartago' },
];

// Lista mock de cantones; se filtra en UI por province_id según la provincia elegida.
export const CANTONS: canton[] = [
  { id: 'sj-central', province_id: 'san-jose', name: 'San José' },
  { id: 'escazu', province_id: 'san-jose', name: 'Escazú' },
  { id: 'alajuela-central', province_id: 'alajuela', name: 'Alajuela' },
];

// Lista mock de distritos; se filtra en UI por canton_id según el cantón elegido.
export const DISTRICTS: district[] = [
  { id: 'carmen', canton_id: 'sj-central', name: 'Carmen' },
  { id: 'merced', canton_id: 'sj-central', name: 'Merced' },
  { id: 'escazu-district', canton_id: 'escazu', name: 'Escazú' },
  { id: 'alajuela-d', canton_id: 'alajuela-central', name: 'Alajuela' },
];
