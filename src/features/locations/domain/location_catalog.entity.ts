// Catálogo geográfico real de Costa Rica devuelto por GET /api/v1/public/locations.
// Los identificadores son códigos oficiales (no IDs numéricos de BD): provincia 1..7,
// cantón 3 dígitos y distrito 5 dígitos (ej. Pocosol = '21013').

// Distrito seleccionable: su `code` de 5 dígitos es lo que espera la API como `district_code`.
export type location_district = {
  code: string;
  name: string;
};

// Cantón del catálogo con sus distritos ya anidados (evita joins en UI).
export type location_canton = {
  code: string;
  name: string;
  districts: location_district[];
};

// Provincia del catálogo con sus cantones anidados; `code` tiene 1 dígito ('1' a '7').
export type location_province = {
  code: string;
  name: string;
  cantons: location_canton[];
};

// Raíz de la respuesta del endpoint público de ubicaciones.
export type location_catalog = {
  provinces: location_province[];
};
