import { z } from 'zod';

// Valores del contrato propuesto en docs/contrato_api_portada.md (HU049):
// el backend calcula stock_status; el front solo lo presenta.
export const stock_status_schema = z.enum([
  'DISPONIBLE',
  'STOCK_BAJO',
  'AGOTADO',
]);

export type stock_status = z.infer<typeof stock_status_schema>;

// Modalidad de venta a granel definida en el contrato de portada.
export const sale_type_schema = z.enum(['PESO', 'UNIDAD']);
export type sale_type = z.infer<typeof sale_type_schema>;

// Categoría resumida: solo id y nombre, suficiente para la etiqueta de la tarjeta.
export const home_category_schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

// Imagen opcional: url y alt_text pueden ser null si el producto aún no tiene foto (R2).
export const home_image_schema = z.object({
  url: z.string().nullable(),
  alt_text: z.string().nullable(),
});

// Producto de portada: debe coincidir campo por campo con docs/contrato_api_portada.md.
export const home_product_schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: home_category_schema,
  // Precio entero en colones costarricenses (₡), sin decimales.
  price: z.number().int().nonnegative(),
  sale_type: sale_type_schema,
  // Texto listo para mostrar junto al precio según sale_type, p. ej. "por 250 g".
  unit_label: z.string().min(1),
  image: home_image_schema,
  stock_status: stock_status_schema,
});

// Envolvente de GET /api/v1/public/home (propuesta pendiente de confirmación por HU049).
export const home_catalog_response_schema = z.object({
  items: z.array(home_product_schema),
});

export type home_product = z.infer<typeof home_product_schema>;
export type home_catalog_response = z.infer<
  typeof home_catalog_response_schema
>;
