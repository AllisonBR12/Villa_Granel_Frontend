# AGENTS — Villa Granel Frontend

Guía obligatoria para agentes de IA que trabajen en este repositorio.

## Antes de tocar código

1. Leer `docs/architecture.md` y `docs/rules.md`.
2. Ubicar el **feature** afectado en `src/features/<feature>/`.
3. No crear capas técnicas globales; todo vive dentro de un feature o en `shared/`.

## Reglas que no se rompen

- Dependencias hacia adentro: `domain` ← `application` ← `infrastructure` ← `ui`.
- El dominio no conoce React, Next, TanStack, Sentry ni Testing Library.
- Un feature no importa `infrastructure`/`ui` de otro feature.
- Nada de `fetch` en componentes: usá hooks de `application`.
- Server Components por defecto; `"use client"` solo si es necesario.
- Validación con Zod en las fronteras; formularios con React Hook Form + Zod.
- **Toda pantalla usa glassmorphism** (superficies translúcidas, bordes luminosos, sombras suaves y fondos degradados sutiles). No se saltea. Detalle en `docs/rules.md` §8.
- **Siempre comentar explicando (métrica obligatoria):** comentarios pequeños pero detallados en código del front (tipos, policies, mappers/adapters, flujos clave en UI/hooks/application). Estilo y ejemplos en `docs/rules.md` §9.

## Convenciones de nombres

- **`snake_case`** para variables, props, parámetros, funciones, métodos, clases, interfaces, tipos y enums.
- **Archivos:** `<nombre>.<tipo>.ts(x)` con ambos en `snake_case` (ej. `users.entity.ts`, `product_card.component.tsx`).
- **`UPPER_SNAKE_CASE`** para constantes, miembros de enum y variables de entorno.
- **Prisma:** modelos y enums en `PascalCase`; campos y relaciones en `snake_case`; tablas/columnas en `snake_case` vía `@@map`/`@map`.
- **Tests:** `<nombre>.<tipo>.test.ts(x)` (unitarios/componentes) y `<nombre>.e2e.ts` (Playwright).
- Identificadores y commits en **inglés**; textos de UI en **español**.
- Clases condicionales con `cn()`.
- **Excepciones obligatorias:** componentes React en `PascalCase`; hooks `use` + PascalCase (`useProducts`); archivos/exports fijos de Next (`page.tsx`, `layout.tsx`, `route.ts`, `metadata`, `default`, `GET/POST`); APIs de terceros.

## Antes de terminar

Ejecutar y dejar en verde:

```bash
npm run build
npm run typecheck
npm run lint
npm run arch:check
npm test
```

## Pendiente (no inventar)

Contrato de API, autenticación (OAuth/JWT y cookies), UX/wireframes y CI/CD están en definición. Sentry está instalado pero sin wiring (falta DSN).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
