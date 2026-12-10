# Villa Granel — Frontend

Sitio web e-commerce de **Villa Granel**. Es la cara visible del negocio: el catálogo de productos, el carrito, el checkout y el panel administrativo que usa el equipo interno.

> **¿Qué es el frontend?** Todo lo que la persona ve y toca en el navegador. Consume datos del backend (la API) y los muestra de forma clara, rápida y accesible.

## Índice

- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Rutas y áreas del sitio](#rutas-y-áreas-del-sitio)
- [Flujo de compra](#flujo-de-compra)
- [Gestión de datos y formularios](#gestión-de-datos-y-formularios)
- [Roles de usuario](#roles-de-usuario)
- [Alta de colaboradores](#alta-de-colaboradores)
- [Puesta en marcha](#puesta-en-marcha)
- [Variables de entorno](#variables-de-entorno)
- [Diseño y accesibilidad](#diseño-y-accesibilidad)
- [Integraciones externas](#integraciones-externas)
- [Pruebas](#pruebas)

## Stack tecnológico

| Área               | Tecnología                | Para qué se usa                                              |
| ------------------ | ------------------------- | ------------------------------------------------------------ |
| Framework          | **Next.js**               | Estructura del sitio, rutas y renderizado rápido.            |
| UI                 | **React 19**              | Construcción de las pantallas a partir de componentes.       |
| Lenguaje           | **TypeScript**            | Código tipado, menos errores en producción.                  |
| Estilos            | **Tailwind CSS**          | Diseño consistente y responsive con clases utilitarias.      |
| Formularios        | **React Hook Form + Zod** | Manejo de formularios y validación de datos.                 |
| Datos del servidor | **TanStack Query**        | Pedir datos a la API, cachearlos y mantenerlos actualizados. |
| Monitoreo          | **Sentry**                | Detección de errores en el navegador.                        |

> **Next.js vs React:** React construye las pantallas; Next.js es el marco que organiza las rutas, el renderizado y la optimización del sitio encima de React.

## Arquitectura

El frontend se divide en tres áreas. Todas consumen la misma **API REST** del backend; nunca acceden directamente a la base de datos.

```mermaid
flowchart TD
    subgraph Next["Next.js (App Router)"]
        PUB["Área pública<br/>catálogo · detalle · info"]
        CLI["Área cliente<br/>perfil · carrito · checkout · pedidos"]
        ADM["Área admin<br/>productos · pedidos · inventario · reportes"]
    end

    RHF["React Hook Form<br/>+ Zod"]
    TQ["TanStack Query"]
    API[("API REST<br/>NestJS")]

    PUB --> TQ
    CLI --> TQ
    ADM --> TQ
    CLI --> RHF
    ADM --> RHF
    TQ -->|"fetch / JSON"| API
```

**En palabras simples:**

- **TanStack Query** se encarga de pedir datos a la API y guardarlos en caché para que la navegación sea rápida.
- **React Hook Form + Zod** validan los formularios antes de enviarlos (por ejemplo, que el correo tenga formato válido).
- Las tres áreas comparten componentes, estilos y tipos.

### Hexagonal + Vertical Slices

El frontend también sigue **Vertical Slices + Arquitectura Hexagonal**, igual que el backend:

- **Vertical Slices:** el código se agrupa por **funcionalidad** (`catalog`, `cart`, `checkout`, `orders`, `auth`, `admin/...`). Cada feature contiene lo suyo: dominio, aplicación, infraestructura y UI.
- **Hexagonal:** el **dominio** (tipos, reglas y esquemas Zod) no depende de React. La **aplicación** (hooks y casos de uso con TanStack Query) orquesta. La **infraestructura** conecta con la API del backend y con el navegador.

```mermaid
flowchart TB
    subgraph Features["features/ (vertical slices)"]
        subgraph CAT["catalog"]
            CATD["domain"] --> CATA["application"] --> CATI["ui + infra"]
        end
        subgraph CART["cart"]
            CARTD["domain"] --> CARTA["application"] --> CARTI["ui + infra"]
        end
        subgraph CHECK["checkout"]
            CHECKD["domain"] --> CHECKA["application"] --> CHECKI["ui + infra"]
        end
    end
    SHARED["shared<br/>ui · lib · api · config"]
    API[("API REST (NestJS)")]
    Features -.-> SHARED
    CATI -->|"HTTP / JSON"| API
    CARTI --> API
    CHECKI --> API
```

| Capa                | Qué contiene                                               | Puede depender de         |
| ------------------- | ---------------------------------------------------------- | ------------------------- |
| **Dominio**         | Tipos, reglas de negocio, esquemas Zod y utilidades puras. | Nada de React ni `fetch`. |
| **Aplicación**      | Hooks y casos de uso con TanStack Query.                   | Dominio.                  |
| **Infraestructura** | Cliente API, mappers y almacenamiento del navegador.       | Aplicación y dominio.     |
| **UI**              | Páginas y componentes de la feature.                       | Aplicación y `shared/ui`. |

### Estructura de carpetas

```text
src/
├─ app/                      # rutas de Next.js (App Router): solo composición
│  ├─ (public)/
│  ├─ (client)/
│  └─ admin/
├─ features/                 # un vertical slice por funcionalidad
│  ├─ catalog/
│  │  ├─ domain/             # tipos, reglas y esquemas Zod
│  │  ├─ application/        # hooks y casos de uso (TanStack Query)
│  │  ├─ infrastructure/     # cliente API y mappers
│  │  └─ ui/                 # componentes de la feature
│  ├─ cart/
│  ├─ checkout/
│  ├─ orders/
│  ├─ auth/
│  └─ admin/
└─ shared/                   # kernel compartido entre features
   ├─ ui/                    # design system (botones, inputs)
   ├─ lib/                   # utilidades puras
   ├─ api/                   # cliente HTTP base
   └─ config/                # variables de entorno
```

> Las páginas en `app/` **componen** features; no contienen lógica de negocio. Esa lógica vive en el dominio y la aplicación de cada slice.

### Buenas prácticas del frontend

| Práctica                          | Cómo se aplica                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| **Server Components por defecto** | Usar `"use client"` solo donde haya interactividad o hooks.                          |
| **Datos con TanStack Query**      | Queries para leer y mutations para escribir; invalidar caché tras cada mutación.     |
| **Validación única con Zod**      | Los esquemas viven en el dominio y se reutilizan en formularios y tipos (`z.infer`). |
| **Sin `fetch` disperso**          | Todo acceso a la API pasa por `shared/api` o la infraestructura de la feature.       |
| **Mappers (anti-corrupción)**     | Convertir los DTOs del backend a modelos del dominio.                                |
| **Componentes delgados**          | La UI presenta; la lógica va en aplicación y dominio.                                |
| **Design system compartido**      | `shared/ui` centraliza componentes y estilos reutilizables.                          |
| **Rendimiento**                   | `next/image`, carga diferida y caché de TanStack Query.                              |
| **Accesibilidad**                 | WCAG 2.1 AA en componentes y formularios.                                            |
| **Manejo de errores**             | Error boundaries y reporte a Sentry.                                                 |
| **Configuración centralizada**    | Variables `NEXT_PUBLIC_*` leídas desde `shared/config`.                              |

## Rutas y áreas del sitio

### Área pública (Visitante)

| Ruta                                  | Pantalla             | Descripción                                                           |
| ------------------------------------- | -------------------- | --------------------------------------------------------------------- |
| `/`                                   | Inicio               | Bienvenida con productos de varias categorías.                        |
| `/catalogo`                           | Catálogo             | Todos los productos, con filtro por categoría y buscador.             |
| `/producto/[id]`                      | Detalle              | Imagen, precio, descripción, usos, beneficios y selector de cantidad. |
| `/quienes-somos`                      | ¿Quiénes somos?      | Historia y datos de contacto.                                         |
| `/contacto`                           | Contacto             | Formulario de mensajes.                                               |
| `/preguntas-frecuentes`               | Preguntas frecuentes | Dudas comunes del negocio.                                            |
| `/login` · `/registro` · `/recuperar` | Autenticación        | Iniciar sesión, crear cuenta y recuperar contraseña.                  |

### Área cliente (sesión iniciada)

| Ruta           | Pantalla         | Descripción                              |
| -------------- | ---------------- | ---------------------------------------- |
| `/perfil`      | Mi perfil        | Datos personales y direcciones de envío. |
| `/carrito`     | Carrito          | Productos, cantidades y total.           |
| `/checkout`    | Finalizar compra | Retiro o envío, costo y confirmación.    |
| `/mis-pedidos` | Historial        | Pedidos con su estado y detalle.         |

### Área administrativa (rol Administrador)

| Ruta                   | Pantalla         | Descripción                                                               |
| ---------------------- | ---------------- | ------------------------------------------------------------------------- |
| `/admin`               | Inicio           | Ventas recientes, pedidos pendientes, stock bajo y avisos.                |
| `/admin/pedidos`       | Pedidos          | Pestañas por estado y verificación de pago SINPE.                         |
| `/admin/productos`     | Productos        | Crear, editar y deshabilitar productos, incluyendo la subida de imágenes. |
| `/admin/categorias`    | Categorías       | Crear y deshabilitar categorías con códigos automáticos.                  |
| `/admin/inventario`    | Inventario       | Stock, alertas e historial de movimientos.                                |
| `/admin/usuarios`      | Usuarios y roles | Crear colaboradores (correo + rol), roles y permisos.                     |
| `/admin/reportes`      | Reportes         | Ventas, productos destacados y proyecciones.                              |
| `/admin/clientes`      | Clientes         | Listado de clientes e historial de compras.                               |
| `/admin/configuracion` | Configuración    | Datos del negocio, tarifas y plazos.                                      |

## Flujo de compra

El registro es obligatorio para comprar. Este es el recorrido completo:

```mermaid
sequenceDiagram
    participant V as Visitante
    participant FE as Frontend
    participant API as Backend

    V->>FE: Pulsa "Agregar al carrito"
    FE-->>V: Redirige a Login / Registro
    V->>FE: Inicia sesión o crea cuenta
    V->>FE: Revisa el carrito
    V->>FE: Elige Retiro o Envío
    alt Envío
        FE->>API: Calcula costo por zona y peso
        API-->>FE: Costo de envío + total
    end
    V->>FE: Confirma el pedido
    FE->>API: Crea el pedido
    API-->>FE: Número de pedido + datos SINPE
    FE-->>V: Confirmación, instrucciones y plazos
    V->>V: Paga por SINPE y envía comprobante por WhatsApp
```

**Puntos importantes del flujo:**

- El visitante que intenta comprar es enviado al login.
- En **envío**, el pago por SINPE es obligatorio y el costo se calcula automáticamente.
- En **retiro**, se puede pagar en tienda o por SINPE anticipado.
- Si el pedido supera los **26 kg**, la opción de envío se bloquea y se invita a coordinar por WhatsApp.
- Solo se puede cancelar un pedido mientras esté en estado **Pendiente**.

## Gestión de datos y formularios

| Necesidad             | Solución            | Por qué                                                       |
| --------------------- | ------------------- | ------------------------------------------------------------- |
| Pedir datos de la API | **TanStack Query**  | Caché, reintentos y estados de carga automáticos.             |
| Formularios           | **React Hook Form** | Rápido y con poco re-render.                                  |
| Validación            | **Zod**             | Reglas claras y reutilizables (correo, teléfono, contraseña). |
| Sesión                | JWT del backend     | Se adjunta en cada petición protegida.                        |

> **Consejo:** los datos que cambian poco (categorías, configuración) se cachean más tiempo; los que cambian seguido (pedidos, stock) se refrescan con más frecuencia.

## Roles de usuario

| Rol               | Qué puede hacer                                                     |
| ----------------- | ------------------------------------------------------------------- |
| **Visitante**     | Ver catálogo e información, contactar por WhatsApp.                 |
| **Cliente**       | Comprar, gestionar su perfil, direcciones y ver sus pedidos.        |
| **Administrador** | Todo el panel: productos, pedidos, inventario, reportes y usuarios. |

El acceso al área `/admin` está restringido: si un usuario sin permisos intenta entrar, se le redirige.

## Alta de colaboradores

Los colaboradores **no se invitan**: el administrador los **crea directamente** desde `/admin/usuarios` indicando solo **correo** y **rol**. No se define contraseña en ese formulario.

Al crear la cuenta, el backend envía un correo al nuevo colaborador con un enlace para **crear su contraseña** (similar a "olvidé mi contraseña"). El frontend muestra una confirmación de que el correo fue enviado y el estado de la cuenta como **pendiente** hasta que la persona establezca su contraseña.

```mermaid
sequenceDiagram
    participant A as Administrador
    participant FE as Frontend (/admin/usuarios)
    participant API as Backend
    participant C as Nuevo colaborador

    A->>FE: Ingresa correo y rol
    FE->>API: Crea el colaborador
    API-->>FE: Cuenta creada (pendiente)
    FE-->>A: "Se envió un correo para crear la contraseña"
    API->>C: Correo con enlace para crear contraseña
    C->>FE: Abre el enlace y define su contraseña
    FE->>API: Guarda la contraseña
    API-->>C: Cuenta activa
```

> El administrador nunca conoce ni define la contraseña del colaborador. Si el enlace vence, se puede **reenviar** desde el panel.

## Puesta en marcha

### Requisitos previos

- **Node.js** 20 o superior
- **npm** (incluido con Node)
- El **backend** corriendo (por defecto en `http://localhost:3000`)

### Pasos

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local

# 3. Levantar el sitio en modo desarrollo
npm run dev
```

El sitio queda disponible en `http://localhost:3001`.

### Scripts disponibles

| Comando         | Descripción                                       |
| --------------- | ------------------------------------------------- |
| `npm run dev`   | Inicia en modo desarrollo con recarga automática. |
| `npm run build` | Compila el sitio para producción.                 |
| `npm run start` | Ejecuta la versión compilada.                     |
| `npm run lint`  | Revisa el estilo del código.                      |

### Diseño en Figma (opencode)

El archivo `opencode.json` define un servidor MCP de Figma para que los agentes puedan leer los diseños del proyecto.

Cada persona debe crear un archivo `.figma_token` en la raíz con su **Personal Access Token** de Figma (permiso `file_content:read`). El token se lee con `{file:./.figma_token}` y **no se versiona** (está en `.gitignore`).

```text
# .figma_token  → contenido: solo el token, sin comillas ni "FIGMA_API_KEY="
figd_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Reiniciá opencode después de crear el archivo para que el servidor MCP levante con el token.

## Variables de entorno

Crea un archivo `.env.local` en la raíz:

```env
# URL de la API del backend
NEXT_PUBLIC_API_URL=http://localhost:3000

# URL pública del sitio
NEXT_PUBLIC_SITE_URL=http://localhost:3001

# Número de WhatsApp para consultas (formato internacional)
NEXT_PUBLIC_WHATSAPP_NUMBER=50688888888

# Monitoreo (Sentry)
NEXT_PUBLIC_SENTRY_DSN=https://tu_dsn@sentry.io/proyecto

# Dominio público de Cloudflare R2 (usado por next/image)
NEXT_PUBLIC_R2_PUBLIC_URL=https://images.tudominio.com
```

> Las variables que empiezan con `NEXT_PUBLIC_` son visibles en el navegador. **Nunca** pongas secretos ahí.

## Diseño y accesibilidad

El público es amplio y de distintas edades, así que la interfaz prioriza claridad.

| Principio           | Cómo se aplica                                                            |
| ------------------- | ------------------------------------------------------------------------- |
| **Accesibilidad**   | Contraste adecuado, tipografías legibles y botones grandes (WCAG 2.1 AA). |
| **Responsive**      | Se adapta a computadoras, tabletas y teléfonos.                           |
| **Pocos pasos**     | El proceso de compra es corto y directo.                                  |
| **Confirmaciones**  | Crear, editar o deshabilitar siempre pide confirmación.                   |
| **Idioma y moneda** | Español y colones (₡), con montos enteros.                                |
| **Rendimiento**     | Imágenes optimizadas y páginas principales en menos de 3 segundos.        |

### Estados visuales del producto

| Estado            | Cómo se muestra                                         |
| ----------------- | ------------------------------------------------------- |
| **Disponible**    | Se puede comprar.                                       |
| **Stock bajo**    | Visible, con aviso de pocas unidades.                   |
| **Agotado**       | Se muestra la etiqueta "Agotado" y no se puede comprar. |
| **Deshabilitado** | Oculto del catálogo.                                    |

### Imágenes de productos

Las imágenes **no se guardan en la base de datos**: el administrador las sube desde el formulario de producto y el backend las almacena en **Cloudflare R2**. La base solo guarda el **enlace** de cada imagen, y el frontend las muestra usando ese enlace.

- El formulario permite **subir, reemplazar y ordenar** varias imágenes.
- El frontend nunca sube archivos directamente a R2: siempre pasa por el backend.
- El frontend las renderiza con `next/image` (`ResponsiveImage`); el dominio público de R2 se autoriza con `NEXT_PUBLIC_R2_PUBLIC_URL` (ver `images.remotePatterns` en `next.config.ts`). Sin esa variable, las imágenes externas quedan bloqueadas.

## Integraciones externas

| Integración              | Uso                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------- |
| **WhatsApp**             | Botón de chat directo y aviso con mensaje prellenado cuando el pedido está listo.   |
| **Instagram / Facebook** | Enlaces a las redes del negocio.                                                    |
| **Google (OAuth 2.0)**   | Registro e inicio de sesión con cuenta de Google.                                   |
| **Cloudflare R2**        | Almacenamiento de las imágenes de productos; el frontend las muestra por su enlace. |
| **Sentry**               | Reporte de errores en el navegador.                                                 |

> Aclaración: el aviso por WhatsApp es un **botón con mensaje prellenado**; no se envía automáticamente por la API de WhatsApp Business.

## Pruebas

Se recomienda probar los flujos críticos:

- Registro, login y recuperación de contraseña.
- Alta de colaborador y creación de contraseña por enlace de correo.
- Agregar al carrito y validación de mínimos y máximos.
- Cálculo y bloqueo de envío según peso.
- Checkout en retiro y en envío.
- Cancelación de pedidos y solicitud de reembolso.
- Subida, reemplazo y orden de imágenes de producto.
- Acceso restringido al panel según rol.

## Notas del alcance

Fuera de esta fase inicial:

- Aplicación móvil nativa (el sitio es web y responsive).
- Pasarela de pago automática.
- Rastreo de envíos.
- Multilenguaje y multimoneda (solo español y colones).
- Chatbots o automatización de redes sociales.
