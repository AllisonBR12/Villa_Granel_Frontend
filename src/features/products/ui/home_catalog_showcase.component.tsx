import type { home_product } from '../domain/product.entity';
import { ProductCard } from './product_card.component';

type home_catalog_showcase_props = {
  products: home_product[];
  error?: boolean;
};

// Bloque de portada (HU043): muestra los productos en el orden exacto que llega del backend.
// Ante un fallo de la API muestra un mensaje, nunca un respaldo con datos mock.
// Los chips de categorías navegables y el CTA al catálogo se restauran en HU044.
export function HomeCatalogShowcase({
  products,
  error = false,
}: home_catalog_showcase_props) {
  return (
    <section
      aria-labelledby="home-catalog-title"
      className="rounded-3xl border border-white/70 bg-gradient-to-br from-white/55 via-[#FDF5E6]/55 to-[#DBCBB1]/35 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-10"
    >
      <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
        Nuestra variedad
      </p>
      <h2
        id="home-catalog-title"
        className="mt-2 font-display text-3xl font-semibold text-[#1B4D3E] sm:text-4xl"
      >
        Conocé la variedad de la tienda
      </h2>
      <p className="mt-2 max-w-2xl font-sans text-sm text-[#1B2B22]/80 sm:text-base">
        Especias, frutos secos, semillas e infusiones a granel, elegidos con
        cuidado para tu despensa.
      </p>

      {error ? (
        <p
          role="status"
          className="mt-6 rounded-2xl border border-white/70 bg-white/50 p-5 font-sans text-sm text-[#1B2B22]/80 backdrop-blur-md"
        >
          No pudimos cargar los productos en este momento. Intentá más tarde.
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product_item) => (
            <ProductCard key={product_item.id} product={product_item} />
          ))}
        </div>
      )}
    </section>
  );
}
