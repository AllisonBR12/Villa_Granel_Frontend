# Reglas del proyecto — Villa Granel Frontend

Reglas **no negociables**. Varias se validan automáticamente; el resto se revisa en PR.

## 1. Arquitectura (se valida con `npm run arch:check`)

- El `domain` **no** importa React, Next, TanStack, Sentry ni Testing Library.
- El `domain` **no** importa `application`, `infrastructure` ni `ui`.
- `application` **no** importa `infrastructure` ni `ui`; usa puertos.
- Un feature **no** importa `infrastructure`/`ui` de otro feature; usa su API pública.
- Prohibidas las dependencias circulares.

## 2. Código

- **Server Components por defecto.** `"use client"` solo con estado, efectos o browser APIs.
- **Nada de `fetch` en componentes.** Las llamadas viven en `infrastructure` y se exponen vía hooks de `application`.
- **Validación con Zod en las fronteras** (respuestas de API y formularios).
- **Formularios** con React Hook Form + Zod.
- **Dominio puro:** sin React, sin `window`, sin `fetch`.
- **`cn()`** (clsx + tailwind-merge) para clases condicionales.
- Sin `any`; TypeScript en `strict`.
- Componentes accesibles: `aria-*`, foco visible y contraste.

## 3. Nombres, formato y casing

Regla general: **`snake_case`** en todo el código propio.

| Elemento                                                      | Convención                      | Ejemplo                                                    |
| ------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------- |
| Archivos propios (`.ts`/`.tsx`)                               | `<nombre>.<tipo>.ts(x)`         | `users.entity.ts`, `product_card.component.tsx`            |
| Variables, props, parámetros, funciones y métodos             | `snake_case`                    | `cart_total`, `calculate_total()`                          |
| Clases, interfaces, type aliases y enums                      | `snake_case`                    | `type order_status`, `class cart_storage`                  |
| Constantes de módulo, miembros de enum y variables de entorno | `UPPER_SNAKE_CASE`              | `MAX_ITEMS`, `order_status.PENDING`, `NEXT_PUBLIC_API_URL` |
| Prisma: modelos y enums                                       | `PascalCase`                    | `model OrderLine`                                          |
| Prisma: campos y relaciones                                   | `snake_case`                    | `created_at`                                               |
| Tablas y columnas en DB                                       | `snake_case` vía `@@map`/`@map` | `@@map("order_lines")`                                     |
| Componentes React                                             | `PascalCase`                    | `ProductCard`, `CartSummary`                               |
| Custom hooks                                                  | `use` + PascalCase              | `useProducts`                                              |

- Archivos: `<nombre>.<tipo>.ts(x)`, con `nombre` y `tipo` en `snake_case` (ej. `users.entity.ts`, `product_card.component.tsx`).
- Tipos habituales: `entity`, `value_object`, `port`, `type` (domain); `use_case`, `hook` (application); `repository`, `client`, `mapper`, `adapter`, `storage` (infrastructure); `component`, `context`, `provider` (ui); `util`, `config` (shared).
- Adaptadores por tecnología con prefijo: `http_catalog.repository.ts`.
- Tests: `<nombre>.<tipo>.test.ts(x)`; e2e: `<nombre>.e2e.ts`.
- Identificadores y commits en **inglés**; textos de UI en **español**.
- Formato con **Prettier**; lint con **ESLint** (`eslint-config-next`).
- Clases Tailwind ordenadas por el plugin de Prettier.

### Excepciones obligatorias (las impone el tooling, no se cambian)

- **Componentes React:** `PascalCase` (`ProductCard`). JSX trata un tag en minúscula como elemento HTML nativo; no es negociable.
- **Custom hooks:** `use` + PascalCase (`useProducts`). `eslint-plugin-react-hooks` reconoce hooks con `/^use[A-Z0-9]/`, así que `use_products` **no** se detectaría como hook (se pierde la validación de reglas de hooks).
- **Next.js (archivos/exports fijos):** `page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `middleware.ts`, `metadata`, `generateMetadata`, `default`, `GET/POST`.
- **Tipos/APIs de terceros:** `Metadata`, `NextConfig`, etc.

## 4. Testing

- Unitarias/componentes: **Vitest + Testing Library** (`*.test.ts(x)`).
- E2E: **Playwright** en `e2e/` (`*.e2e.ts`).
- Cobertura mínima global: **70%** de líneas (configurado en `vitest.config.ts`).

## 5. Git y revisión

- Commits claros y descriptivos en **inglés** (sin validación automática de formato).
- Pre-commit: `lint-staged` (ESLint + Prettier sobre lo staged).
- Antes de abrir PR: `npm run typecheck && npm run lint && npm run arch:check && npm test && npm run build`.
- PRs pequeños y enfocados; un PR = una unidad revisable.
- Prohibido commitear secretos. `.env*` no se versiona; `.env.example` se mantiene actualizado.

## 6. Definition of Done

- [ ] `npm run build` compila.
- [ ] `npm run typecheck` sin errores.
- [ ] `npm run lint` sin errores.
- [ ] `npm run arch:check` sin violaciones.
- [ ] `npm test` en verde y cobertura ≥ umbral.
- [ ] Las pantallas nuevas y modificadas usan glassmorphism (ver §8).
- [ ] Docs/ADRs actualizados si cambió una decisión.

## 7. Skills / reglas para agentes de IA

Antes de proponer o escribir código, todo agente debe:

1. Leer `docs/architecture.md` y este archivo.
2. Ubicar el **feature** correspondiente; no crear capas globales nuevas.
3. Respetar la regla de dependencias (verificable con `arch:check`).
4. No inventar el contrato de API ni decisiones pendientes.
5. Ejecutar los checks del punto 6 antes de dar una tarea por terminada.

## 8. Diseño visual — glassmorphism (no negociable)

**Toda pantalla y toda superficie del producto usa glassmorphism. No hay excepciones y no se puede saltear en ninguna HU.**

- **Superficies translúcidas con efecto de vidrio:** tarjetas, paneles, barras y contenedores con fondo semi-transparente (`bg-white/40`, `bg-white/60`, o variantes de marca con opacidad) más `backdrop-blur` (mínimo `backdrop-blur-md`).
- **Bordes luminosos:** `border` claro y translúcido (`border-white/60`, `border-white/80`) o de acento (`#DBCBB1`), opcionalmente con borde en gradiente.
- **Sombras suaves:** difusas, de baja opacidad y con tinte de marca; nunca sombras duras ni negro puro (`shadow-lg`/`shadow-xl` con color, no `#000`).
- **Fondos degradados sutiles:** el fondo de pantalla y de cada sección usa gradientes suaves entre los tokens de marca (`#FDF5E6`, `#1B4D3E`, `#DBCBB1`); prohibido dejar fondos planos duros como base.
- **Accesibilidad manda:** el texto sobre vidrio debe cumplir contraste WCAG AA (ver §2); si no, subir la opacidad de la superficie antes de bajar el contraste del texto.
- **Tipografías de marca:** Cormorant Garamond (títulos) + DM Sans (texto), según el frame de Figma.

## 9. Comentarios y explicación (métrica obligatoria)

**Siempre comentar explicando.** En todo el front (y en el código que se agregue/modifique) se deben dejar **comentarios pequeños pero detallados** que expliquen el “por qué” y el contexto útil, no solo el “qué” obvio.

- **Objetivo:** que cualquiera (y la IA) entienda intención, decisiones y límites sin tener que reconstruirlo.
- **Estilo:** comentarios cortos, directos y concretos (una o pocas líneas). Evitar ruido; priorizar claridad.
- **Dónde aplica (mínimo):**
  - Tipos/contratos (interfaces, type aliases, DTOs): explicar qué representa y para qué se usa.
  - Reglas de dominio/policies: explicar la regla de negocio y sus casos límite.
  - Mappers/adapters: explicar qué transforma y por qué (origen/destino).
  - Flujos no triviales en UI/hooks/application: explicar el paso clave o la decisión.
- **No reemplaza documentación grande:** si hace falta más contexto, enlazar a `docs/*` o ADRs; el comentario explica lo inmediato.

**Ejemplo (estilo esperado, inspirado en backend):** comentarios pequeños que aclaran propósito y resultado.

```ts
// Datos necesarios para iniciar el flujo de sesión con proveedor externo (mock en FE)
// (se envía al cliente de auth y se usa solo en frontera UI/application).
export interface oauth_start_request {
  provider: string;
}

// Resultado del inicio: URL a la que redirigir al usuario para autenticarse.
export interface oauth_start_result {
  redirect_url: string;
}
```

En TSX, comentar bloques clave cuando aporte (ej. “por qué este guard bloquea”, “por qué se usa swap de vista en la misma ruta”), con el mismo criterio: breve y detallado.

## Comandos

| Comando              | Qué hace                               |
| -------------------- | -------------------------------------- |
| `npm run dev`        | Desarrollo en `http://localhost:3001`. |
| `npm run build`      | Build de producción.                   |
| `npm run typecheck`  | Chequeo de tipos.                      |
| `npm run lint`       | ESLint.                                |
| `npm run arch:check` | Valida fronteras hexagonales.          |
| `npm test`           | Unitarias (Vitest).                    |
| `npm run test:cov`   | Unitarias + cobertura.                 |
| `npm run test:e2e`   | E2E (Playwright).                      |
| `npm run format`     | Formatea con Prettier.                 |
