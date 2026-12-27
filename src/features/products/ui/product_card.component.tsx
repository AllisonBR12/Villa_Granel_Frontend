import Link from 'next/link';
import { cn } from '@/shared/lib/cn.util';
import { ResponsiveImage } from '@/shared/ui/responsive_image.component';
import type { home_product } from '../domain/product.entity';
import {
  format_price_crc,
  get_product_detail_href,
} from '../domain/product.policy';
import { ProductStatusBadge } from './product_status_badge.component';

type product_card_props = {
  product: home_product;
  className?: string;
};

// Tarjeta de portada (HU043): categoría + nombre + precio/estado; toda la tarjeta es clickeable
// al detalle (HU045, hoy 404). El hover resalta la superficie para indicar interacción.
export function ProductCard({ product, className }: product_card_props) {
  const image_url = product.image.url;
  const image_alt = product.image.alt_text ?? product.name;
  // Muestra la unidad de forma compacta ("250 g" / "unidad") junto al precio.
  const unit_label = product.unit_label.replace(/^por\s+/i, '').trim();

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/50 shadow-lg shadow-[#1B4D3E]/10 backdrop-blur-md transition-all duration-200 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#1B4D3E] hover:-translate-y-1 hover:border-[#1B4D3E]/25 hover:bg-white/70 hover:shadow-2xl hover:shadow-[#1B4D3E]/20',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-white/60 bg-gradient-to-br from-[#FDF5E6] to-[#DBCBB1]/70">
        {image_url ? (
          <ResponsiveImage
            src={image_url}
            alt={image_alt}
            width={400}
            height={400}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center font-display text-4xl text-[#1B4D3E]/40"
            aria-hidden="true"
          >
            VG
          </div>
        )}
        <ProductStatusBadge
          status={product.stock_status}
          className="absolute top-3 right-3 z-10"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="font-sans text-xs font-semibold tracking-[0.16em] text-[#1B4D3E]/80 uppercase">
          {product.category.name}
        </p>
        <h3 className="font-display text-2xl font-semibold text-[#1B2B22] transition-colors group-hover:text-[#1B4D3E]">
          <Link
            href={get_product_detail_href(product.id)}
            aria-label={`Ver detalle de ${product.name}`}
            className="flex min-h-11 items-center rounded-lg after:absolute after:inset-0 focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-white/60 pt-3">
          <span className="font-display text-2xl font-semibold text-[#1B4D3E]">
            {format_price_crc(product.price)}
          </span>
          <span className="font-sans text-sm text-[#1B2B22]/70">
            / {unit_label}
          </span>
        </div>
      </div>
    </article>
  );
}
