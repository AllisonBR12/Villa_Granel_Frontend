import type { home_product } from '../domain/product.entity';
import type { home_catalog_port } from '../domain/product.port';

// Caso de uso HU043: muestra los productos tal como llegan del puerto.
// La selección variada y la prioridad de destacados son responsabilidad del backend (HU049).
export async function get_home_products(
  catalog: home_catalog_port,
): Promise<home_product[]> {
  const response = await catalog.get_home_catalog();
  return response.items;
}
