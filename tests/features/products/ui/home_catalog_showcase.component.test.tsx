import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { get_home_products } from '@/features/products/application/get_home_products.use_case';
import { mock_home_catalog_repository } from '@/features/products/infrastructure/mock_home_catalog.repository';
import { HomeCatalogShowcase } from '@/features/products/ui/home_catalog_showcase.component';

vi.mock('next/image', () => ({
  default: () => null,
}));

describe('HomeCatalogShowcase (HU043)', () => {
  it('muestra variedad de categorías y enlaces al detalle, sin navegación a catálogo', async () => {
    const products = await get_home_products(
      new mock_home_catalog_repository(),
    );
    render(<HomeCatalogShowcase products={products} />);

    expect(
      screen.getByRole('heading', { name: 'Conocé la variedad de la tienda' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /^Ver detalle de / }),
    ).toHaveLength(products.length);
    expect(screen.queryByRole('link', { name: 'Catálogo' })).toBeNull();
  });

  it('muestra un mensaje y oculta las tarjetas si falla la carga', () => {
    render(<HomeCatalogShowcase products={[]} error />);

    expect(
      screen.getByText(/No pudimos cargar los productos en este momento/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
