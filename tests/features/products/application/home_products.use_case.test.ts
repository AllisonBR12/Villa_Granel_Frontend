import { describe, expect, it } from 'vitest';
import { get_home_products } from '@/features/products/application/get_home_products.use_case';
import type { home_catalog_response } from '@/features/products/domain/product.entity';
import type { home_catalog_port } from '@/features/products/domain/product.port';
import { mock_home_catalog_repository } from '@/features/products/infrastructure/mock_home_catalog.repository';

describe('caso de uso de la portada (HU043)', () => {
  it('muestra los productos exactamente en el orden que devuelve el puerto', async () => {
    const port: home_catalog_port = {
      async get_home_catalog(): Promise<home_catalog_response> {
        return { items: [] };
      },
    };
    const ordered_items = [
      {
        id: 'zultimo',
        name: 'Zúltimo',
        category: { id: 'b', name: 'Semillas' },
        price: 100,
        sale_type: 'UNIDAD' as const,
        unit_label: 'por unidad',
        image: { url: null, alt_text: null },
        stock_status: 'AGOTADO' as const,
      },
      {
        id: 'aprimero',
        name: 'Aprimero',
        category: { id: 'b', name: 'Semillas' },
        price: 200,
        sale_type: 'PESO' as const,
        unit_label: 'por 100 g',
        image: { url: null, alt_text: null },
        stock_status: 'DISPONIBLE' as const,
      },
    ];
    port.get_home_catalog = async () => ({ items: ordered_items });

    expect(await get_home_products(port)).toEqual(ordered_items);
  });

  it('entrega variedad de categorías y estados desde el mock temporal', async () => {
    const home_products = await get_home_products(
      new mock_home_catalog_repository(),
    );
    const categories = new Set(
      home_products.map((product_item) => product_item.category.name),
    );
    const statuses = new Set(
      home_products.map((product_item) => product_item.stock_status),
    );

    expect(home_products).toHaveLength(8);
    expect(categories.size).toBe(4);
    expect(statuses).toEqual(new Set(['DISPONIBLE', 'STOCK_BAJO', 'AGOTADO']));
  });

  it('propaga el error sin recurrir al mock como respaldo', async () => {
    const failing_port: home_catalog_port = {
      async get_home_catalog(): Promise<home_catalog_response> {
        throw new Error('API caída');
      },
    };

    await expect(get_home_products(failing_port)).rejects.toThrow('API caída');
  });
});
