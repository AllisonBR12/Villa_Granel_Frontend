import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/shared/lib/cn.util';
import type { stock_status } from '../domain/product.entity';
import { get_status_label } from '../domain/product.policy';

// Icono + texto para que el estado no dependa solo del color (WCAG 1.4.1).
const STATUS_CONFIG: Record<
  stock_status,
  { badge_class: string; Icon: typeof CheckCircle2 }
> = {
  DISPONIBLE: {
    badge_class: 'border-[#1B4D3E]/30 bg-[#1B4D3E]/10 text-[#1B4D3E]',
    Icon: CheckCircle2,
  },
  STOCK_BAJO: {
    badge_class: 'border-[#8A5A1B]/30 bg-[#FDF5E6]/90 text-[#7A4A12]',
    Icon: AlertTriangle,
  },
  AGOTADO: {
    badge_class: 'border-[#7A3B3B]/30 bg-[#F7E6E4]/90 text-[#7A3B3B]',
    Icon: XCircle,
  },
};

type product_status_badge_props = {
  status: stock_status;
  className?: string;
};

export function ProductStatusBadge({
  status,
  className,
}: product_status_badge_props) {
  const { badge_class, Icon } = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs font-medium shadow-sm shadow-[#1B4D3E]/10 backdrop-blur-md',
        badge_class,
        className,
      )}
    >
      <Icon size={14} aria-hidden="true" />
      {get_status_label(status)}
    </span>
  );
}
