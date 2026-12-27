import {
  home_catalog_response_schema,
  type home_catalog_response,
  type home_product,
} from '../domain/product.entity';
import type { home_catalog_port } from '../domain/product.port';

// Catálogo crudo de muestra agrupado por categoría, con los destacados primero en cada grupo.
// Solo existe mientras HU049 no entregue la API; NO es respaldo ante un fallo de la API.
const RAW_MOCK_ITEMS: home_product[] = [
  {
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
    stock_status: 'DISPONIBLE',
  },
  {
    id: 'comino-entero',
    name: 'Comino entero',
    category: { id: 'cat-especias', name: 'Especias' },
    price: 1350,
    sale_type: 'PESO',
    unit_label: 'por 100 g',
    image: {
      url: '/products/especias.svg',
      alt_text: 'Frasco de especias a granel de Villa Granel',
    },
    stock_status: 'STOCK_BAJO',
  },
  {
    id: 'almendras-naturales',
    name: 'Almendras naturales',
    category: { id: 'cat-frutos-secos', name: 'Frutos secos' },
    price: 4200,
    sale_type: 'PESO',
    unit_label: 'por 250 g',
    image: {
      url: '/products/frutos-secos.svg',
      alt_text: 'Bowl de frutos secos a granel de Villa Granel',
    },
    stock_status: 'DISPONIBLE',
  },
  {
    id: 'pasas-doradas',
    name: 'Pasas doradas',
    category: { id: 'cat-frutos-secos', name: 'Frutos secos' },
    price: 2100,
    sale_type: 'PESO',
    unit_label: 'por 200 g',
    image: {
      url: '/products/frutos-secos.svg',
      alt_text: 'Bowl de frutos secos a granel de Villa Granel',
    },
    stock_status: 'AGOTADO',
  },
  {
    id: 'semillas-de-chia',
    name: 'Semillas de chía',
    category: { id: 'cat-semillas', name: 'Semillas' },
    price: 2300,
    sale_type: 'PESO',
    unit_label: 'por 250 g',
    image: {
      url: '/products/semillas.svg',
      alt_text: 'Frasco de semillas a granel de Villa Granel',
    },
    stock_status: 'DISPONIBLE',
  },
  {
    id: 'semillas-de-girasol',
    name: 'Semillas de girasol',
    category: { id: 'cat-semillas', name: 'Semillas' },
    price: 1600,
    sale_type: 'PESO',
    unit_label: 'por 250 g',
    image: {
      url: '/products/semillas.svg',
      alt_text: 'Frasco de semillas a granel de Villa Granel',
    },
    stock_status: 'AGOTADO',
  },
  {
    id: 'te-verde-sencha',
    name: 'Té verde Sencha',
    category: { id: 'cat-infusiones', name: 'Infusiones' },
    price: 2600,
    sale_type: 'PESO',
    unit_label: 'por 100 g',
    image: {
      url: '/products/infusiones.svg',
      alt_text: 'Taza de infusión de Villa Granel',
    },
    stock_status: 'DISPONIBLE',
  },
  {
    id: 'manzanilla-entera',
    name: 'Manzanilla entera',
    category: { id: 'cat-infusiones', name: 'Infusiones' },
    price: 1950,
    sale_type: 'UNIDAD',
    unit_label: 'por bolsita',
    image: {
      url: '/products/infusiones.svg',
      alt_text: 'Taza de infusión de Villa Granel',
    },
    stock_status: 'STOCK_BAJO',
  },
];

// Selección variada (round-robin entre categorías, respetando el orden de destacados de cada
// grupo). Vive EXCLUSIVAMENTE en el mock temporal: al conectar la API de HU049 este archivo se
// retira y el front muestra `items` exactamente como los devuelve el backend, sin reordenar.
function build_mock_home_catalog(
  items: home_product[],
  max_per_category = 2,
): home_catalog_response {
  const by_category = new Map<string, home_product[]>();

  for (const product_item of items) {
    const bucket = by_category.get(product_item.category.id) ?? [];
    bucket.push(product_item);
    by_category.set(product_item.category.id, bucket);
  }

  const buckets = [...by_category.values()].map((bucket) =>
    bucket.slice(0, max_per_category),
  );
  const selected: home_product[] = [];
  let has_more = true;
  let position = 0;

  while (has_more) {
    has_more = false;
    for (const bucket of buckets) {
      const product_item = bucket[position];
      if (product_item) {
        selected.push(product_item);
        has_more = true;
      }
    }
    position += 1;
  }

  return home_catalog_response_schema.parse({ items: selected });
}

const MOCK_HOME_CATALOG = build_mock_home_catalog(RAW_MOCK_ITEMS);

// Adaptador en memoria del puerto de portada; se sustituye por el adapter HTTP de HU049.
export class mock_home_catalog_repository implements home_catalog_port {
  async get_home_catalog(): Promise<home_catalog_response> {
    return MOCK_HOME_CATALOG;
  }
}
