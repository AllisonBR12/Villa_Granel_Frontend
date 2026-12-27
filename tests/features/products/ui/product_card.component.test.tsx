import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { home_product } from '@/features/products/domain/product.entity';
import { ProductCard } from '@/features/products/ui/product_card.component';

vi.mock('next/image', () => ({
  default: () => null,
}));

const SAMPLE_PRODUCT: home_product = {
  id: 'canela-ceylan',
  name: 'Canela de Ceylán',
  category: { id: 'cat-especias', name: 'Especias' },
  price: 2450,
  sale_type: 'PESO',
  unit_label: 'por 250 g',
  image: {
    url: '/products/especias.svg',
    alt_text: 'Frasco de especias a granel de Villa Granel',
  },
  stock_status: 'STOCK_BAJO',
};

describe('ProductCard (HU043)', () => {
  it('muestra categoría, nombre, precio con unidad compacta, estado y enlace al detalle', () => {
    const { container } = render(<ProductCard product={SAMPLE_PRODUCT} />);

    expect(screen.getByText('Especias')).toBeInTheDocument();
    expect(screen.getByText('Canela de Ceylán')).toBeInTheDocument();
    expect(screen.getByText('Stock bajo')).toBeInTheDocument();
    expect(screen.getByText(/2.?450/)).toBeInTheDocument();
    expect(screen.getByText('/ 250 g')).toBeInTheDocument();
    expect(screen.queryByText('Ver detalle')).toBeNull();
    expect(container.querySelector('span svg')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Ver detalle de Canela de Ceylán' }),
    ).toHaveAttribute('href', '/producto/canela-ceylan');
    expect(
      screen.getByRole('link', { name: 'Ver detalle de Canela de Ceylán' }),
    ).toHaveClass('min-h-11');
  });
});
