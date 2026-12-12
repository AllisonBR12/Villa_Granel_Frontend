export type province = { id: string; name: string };
export type canton = { id: string; province_id: string; name: string };
export type district = { id: string; canton_id: string; name: string };

export const PROVINCES: province[] = [
  { id: 'san-jose', name: 'San José' },
  { id: 'alajuela', name: 'Alajuela' },
  { id: 'cartago', name: 'Cartago' },
];

export const CANTONS: canton[] = [
  { id: 'sj-central', province_id: 'san-jose', name: 'San José' },
  { id: 'escazu', province_id: 'san-jose', name: 'Escazú' },
  { id: 'alajuela-central', province_id: 'alajuela', name: 'Alajuela' },
];

export const DISTRICTS: district[] = [
  { id: 'carmen', canton_id: 'sj-central', name: 'Carmen' },
  { id: 'merced', canton_id: 'sj-central', name: 'Merced' },
  { id: 'escazu-district', canton_id: 'escazu', name: 'Escazú' },
  { id: 'alajuela-d', canton_id: 'alajuela-central', name: 'Alajuela' },
];
