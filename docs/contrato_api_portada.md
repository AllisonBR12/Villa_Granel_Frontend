# Propuesta de contrato de API — Portada (HU043 → HU049)

> **Estado: PROPUESTA del frontend.** El backend (HU049) debe confirmar o ajustar la ruta, la envolvente y los campos antes de implementarla. El esquema Zod del front en `src/features/products/domain/product.entity.ts` debe coincidir exactamente con lo que se acuerde aquí; si cambia algo, se actualizan ambos juntos.

Convención: `snake_case` en campos y valores, igual que `/api/v1/public/settings` (HU042). Textos de UI en español, montos enteros en colones costarricenses (₡).

## Ruta sugerida

`GET /api/v1/public/home`

Alternativa a evaluar por backend: `GET /api/v1/public/products/featured`. Se prefiere `/home` porque la respuesta es una selección variada para la portada, no el catálogo completo (HU044).

## Envolvente de respuesta

```json
{
  "items": []
}
```

- `items`: arreglo de productos seleccionados y **ya ordenados por el backend**, con variedad de categorías y prioridad de destacados. El front **no** selecciona ni reordena: muestra `items` exactamente en el orden recibido.
- Los productos deshabilitados **no** se incluyen en `items` (regla del catálogo público en `README.md`).
- Sin paginación ni filtros en este endpoint; eso corresponde a HU044.
- Si la API falla, la portada muestra un mensaje en la sección (sin tarjetas) y **no** usa datos mock como respaldo.

## Producto de la portada

| Campo          | Tipo                                        | Descripción                                                                                                          |
| -------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `id`           | `string`                                    | Identificador estable del producto; se usa en el enlace al detalle `/producto/:id` (HU045).                          |
| `name`         | `string`                                    | Nombre visible en la tarjeta.                                                                                        |
| `category`     | `object`                                    | `{ "id": string, "name": string }`; solo lo necesario para la etiqueta de categoría.                                 |
| `price`        | `integer`                                   | Precio entero en colones (₡), sin decimales.                                                                         |
| `sale_type`    | `"PESO" \| "UNIDAD"`                        | Modalidad de venta a granel.                                                                                         |
| `unit_label`   | `string`                                    | Texto listo para mostrar junto al precio, p. ej. `"por 250 g"` o `"por unidad"`.                                     |
| `image`        | `object \| null`                            | `{ "url": string \| null, "alt_text": string \| null }`; `url` apunta a Cloudflare R2 cuando exista foto.            |
| `stock_status` | `"DISPONIBLE" \| "STOCK_BAJO" \| "AGOTADO"` | **Calculado por el backend** a partir del inventario; el front solo lo muestra (icono + texto), no calcula umbrales. |

### Ejemplo de respuesta

```json
{
  "items": [
    {
      "id": "canela-ceylan",
      "name": "Canela de Ceylán",
      "category": { "id": "cat-especias", "name": "Especias" },
      "price": 2450,
      "sale_type": "PESO",
      "unit_label": "por 250 g",
      "image": {
        "url": "https://images.tudominio.com/canela-ceylan.png",
        "alt_text": "Frasco de canela de Ceylán a granel"
      },
      "stock_status": "DISPONIBLE"
    }
  ]
}
```

## Notas para HU049

- `image.url` y `image.alt_text` pueden ser `null` cuando el producto aún no tiene foto; el front muestra un marcador de posición y usa `name` como texto alternativo de respaldo.
- `next.config.ts` ya habilita `images.remotePatterns` desde `NEXT_PUBLIC_R2_PUBLIC_URL`; el backend debe devolver URLs de ese dominio.
- Mientras HU049 no esté implementada, el front usa datos de muestra locales marcados como temporales (`src/features/products/infrastructure/mock_home_catalog.repository.ts`), donde vive la única selección variada (round-robin) y prioridad de destacados, solo para simular la respuesta del backend. Al conectar la API ese archivo se retira y el front muestra `items` tal como llegan. Nunca se usa como respaldo si la API falla.
