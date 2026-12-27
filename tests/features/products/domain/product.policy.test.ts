import { describe, expect, it } from 'vitest';
import {
  home_catalog_response_schema,
  type home_product,
  type stock_status,
} from '@/features/products/domain/product.entity';
import {
  format_price_crc,
  get_product_detail_href,
  get_status_label,
} from '@/features/products/domain/product.policy';

function build_product(
  id: string,
  stock_status_value: stock_status,
): home_product {
  return {
    id,
    name: id,
    category: { id: 'a', name: 'Especias' },
    price: 2450,
    sale_type: 'PESO',
    unit_label: 'por 250 g',
    image: { url: null, alt_text: null },
    stock_status: stock_status_value,
  };
}

describe('portada: contrato y políticas', () => {
  it('valida la envolvente del contrato propuesto para HU049', () => {
    const response = home_catalog_response_schema.parse({
      items: [build_product('canela', 'DISPONIBLE')],
    });

    expect(response.items).toHaveLength(1);
    expect(response.items[0].stock_status).toBe('DISPONIBLE');
  });

  it('muestra etiquetas en español del estado calculado por el backend', () => {
    expect(get_status_label('DISPONIBLE')).toBe('Disponible');
    expect(get_status_label('STOCK_BAJO')).toBe('Stock bajo');
    expect(get_status_label('AGOTADO')).toBe('Agotado');
  });

  it('formatea colones enteros y apunta al detalle de HU045', () => {
    expect(format_price_crc(2450)).toMatch(/₡2.?450/);
    expect(get_product_detail_href('canela')).toBe('/producto/canela');
  });
});
