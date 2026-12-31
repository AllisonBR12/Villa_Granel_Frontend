import type {
  location_canton,
  location_district,
  location_province,
} from './location_catalog.entity';

// Policy pura de cascada geográfica: dada una provincia, devuelve solo sus cantones.
// Devuelve [] si el código no existe (por ejemplo mientras el catálogo aún está cargando).
export function find_cantons_by_province(
  provinces: location_province[],
  province_code: string,
): location_canton[] {
  return (
    provinces.find((province) => province.code === province_code)?.cantons ?? []
  );
}

// Policy pura de cascada: dada la lista de cantones ya filtrada y un cantón, sus distritos.
// Recibir `cantons` filtrados garantiza que nunca se muestren distritos de otra provincia.
export function find_districts_by_canton(
  cantons: location_canton[],
  canton_code: string,
): location_district[] {
  return cantons.find((canton) => canton.code === canton_code)?.districts ?? [];
}
