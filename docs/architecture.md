# Arquitectura — Villa Granel Frontend

Frontend en **Next.js (App Router) + React 19 + TypeScript + Tailwind**, organizado con **Arquitectura Hexagonal + Vertical Slices**. Reglas de cumplimiento obligatorio en [rules.md](./rules.md).

## Principios

1. **Vertical Slices:** el código se agrupa por funcionalidad (`cart`, `catalog`, `orders`…), no por tipo de archivo global.
2. **Hexagonal:** dentro de cada slice, `domain` y `application` no conocen React, Next, `fetch` ni la API concreta. Hablan con el exterior por **puertos**; los **adaptadores** viven en `infrastructure`.
3. **Regla de dependencias hacia adentro:** `domain` ← `application` ← `infrastructure` ← `ui`.
4. **Server Components por defecto:** `"use client"` solo cuando haga falta estado, efectos o APIs del navegador.

| Capa             | Contiene                                                         | Puede depender de                      |
| ---------------- | ---------------------------------------------------------------- | -------------------------------------- |
| `domain`         | Tipos de entidad, value objects, reglas de negocio, **puertos**. | Solo dominio (del slice o `shared`).   |
| `application`    | Hooks de casos de uso (p. ej. TanStack Query), orquestación.     | `domain`.                              |
| `infrastructure` | Clientes HTTP, adaptadores de API, mappers, storage.             | `application` y `domain`.              |
| `ui`             | Componentes y páginas del feature (presentacional).              | `application` (y `domain` para tipos). |

## Estructura

```text
src/
├─ app/                  # rutas (App Router)
│  ├─ (shop)/            # tienda pública
│  ├─ (auth)/            # login / activación de cuenta
│  ├─ (admin)/           # panel administrativo
│  ├─ layout.tsx
│  ├─ page.tsx
│  └─ globals.css
├─ shared/
│  ├─ ui/                # componentes de diseño reutilizables
│  ├─ lib/               # utilidades (cn, format…)
│  ├─ api/               # cliente HTTP base
│  ├─ config/            # configuración/env
│  ├─ hooks/             # hooks genéricos
│  ├─ providers/         # QueryClient, theme, etc.
│  └─ types/             # tipos compartidos
└─ features/             # un vertical slice por funcionalidad
   ├─ auth/       {domain, application, infrastructure, ui}
   ├─ users/      {domain, application, infrastructure, ui}
   ├─ addresses/  {domain, application, infrastructure, ui}
   ├─ categories/ {domain, application, infrastructure, ui}
   ├─ products/   {domain, application, infrastructure, ui}
   ├─ inventory/  {domain, application, infrastructure, ui}
   ├─ orders/     {domain, application, infrastructure, ui}
   ├─ payments/   {domain, application, infrastructure, ui}
   ├─ shipping/   {domain, application, infrastructure, ui}
   ├─ notifications/ {domain, application, infrastructure, ui}
   ├─ reports/    {domain, application, infrastructure, ui}
   ├─ settings/   {domain, application, infrastructure, ui}
   ├─ cart/       {domain, application, infrastructure, ui}
   └─ checkout/   {domain, application, infrastructure, ui}
```

## Flujo de datos

```text
ui (componente)
  └─ application (hook / caso de uso, p. ej. useProducts)
       └─ domain (puerto + tipos/reglas)
            └─ infrastructure (adaptador HTTP que implementa el puerto)
                 └─ API NestJS
```

- Los componentes **no** llaman `fetch` directamente: usan hooks de `application`.
- La API se modela con **Zod** en la frontera (infrastructure) y se mapea a tipos de dominio.
- Los formularios usan **React Hook Form + Zod** (`@hookform/resolvers`).

## Testing

- `domain`/`application`: unitarias (Vitest).
- `infrastructure`: integración de adaptadores con mocks de red.
- Flujos críticos: E2E con Playwright en `e2e/`.

## Pendiente de definición

Contrato de API, estrategia de autenticación (OAuth/JWT y manejo de cookies), wireframe/UX y CI/CD están en discusión. Sentry está instalado pero su wiring queda pendiente de DSN y configuración.
