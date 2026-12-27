import type { stock_status } from './product.entity';

// Etiquetas en español del estado calculado por el backend (HU043).
const STATUS_LABELS: Record<stock_status, string> = {
  DISPONIBLE: 'Disponible',
  STOCK_BAJO: 'Stock bajo',
  AGOTADO: 'Agotado',
};

export function get_status_label(status: stock_status): string {
  return STATUS_LABELS[status];
}

// El negocio maneja montos enteros en colones; se formatea con separador de miles de es-CR.
export function format_price_crc(price: number): string {
  return `₡${price.toLocaleString('es-CR')}`;
}

// Ruta del detalle que implementará HU045; hoy aún no existe y dará 404.
export function get_product_detail_href(product_id: string): string {
  return `/producto/${encodeURIComponent(product_id)}`;
}
