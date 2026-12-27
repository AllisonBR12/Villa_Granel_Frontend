# Pendientes - Módulo 3 (Sitio público y catálogo)

Documento de seguimiento personal. Marcar cada ítem cuando quede resuelto.

## HU042 - Encabezado, pie y contacto visibles

- [x] Conectados datos de contacto/redes/WhatsApp/horario a la configuración real (`GET /api/v1/public/settings`) vía adapter HTTP en `features/settings/infrastructure`.
- [ ] Pendiente: Mostrar `logo_url` de la configuración pública en header/footer cuando exista; hoy el header usa monograma "VG" y la portada usa `/hero.png` local.
- [ ] Pendiente: Confirmar si el header/footer/botón WhatsApp también deben mostrarse en `(auth)` y/o `(admin)`; ajustar layout compartido si aplica.
- [ ] Pendiente: Verificar enlaces de navegación cuando existan las pantallas del módulo (`/catalogo`, `/nosotros`, `/contacto`).

## HU043 - Portada con variedad de productos

- [x] Portada con productos de 4 categorías (especias, frutos secos, semillas, infusiones), tarjetas con precio entero en colones, presentación y estado (icono + texto calculado por el backend).
- [x] Solo frontend: datos de muestra temporales en `features/products/infrastructure/mock_home_catalog.repository.ts` validados con Zod contra la propuesta `docs/contrato_api_portada.md`. La selección variada (round-robin) y la prioridad de destacados viven solo en ese mock; al conectar la API el front muestra `items` tal como llegan (HU049 decide variedad y destacados).
- [x] Sin respaldo mock: si falla la carga, la sección muestra un mensaje y oculta las tarjetas.
- [x] Los enlaces de las tarjetas apuntan a `/producto/[id]` (HU045); esa página aún no existe y hoy dará 404.
- [ ] Pendiente HU044: restaurar el CTA al catálogo y los chips de categorías navegables (`/catalogo?categoria=...`).
- [ ] Pendiente HU045: definir la entidad de detalle (descripción, usos, beneficios) y crear `/producto/[id]`.
- [ ] Pendiente HU049: confirmar o ajustar la propuesta de `docs/contrato_api_portada.md` y sustituir el mock por el adaptador HTTP; el esquema Zod del front debe coincidir con el contrato acordado.
- [ ] Pendiente diseño: el diseño de la portada no se contrastó con Figma (no había archivo/URL disponible).
- [ ] Pendiente imágenes: los SVG en `public/products/` son temporales hasta tener fotos reales servidas desde R2.

## HU0XX - (título)

- [ ] Pendiente:
