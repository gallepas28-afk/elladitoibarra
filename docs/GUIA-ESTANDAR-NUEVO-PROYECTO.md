# 🧩 Guía Estándar para Nuevos Proyectos (Next.js + Tailwind v4)

> **Propósito de este documento**
> Esta guía es una **plantilla de estandarización**. Cuando se crea un proyecto nuevo, otra sesión de Claude debe leer este archivo y replicar exactamente estas convenciones. No es un tutorial de Next.js: es el **contrato de estilo y estructura** que se mantiene igual en todos los proyectos.
>
> Lo único que cambia entre proyectos son **3 entradas** que el usuario proporciona:
> 1. 🎨 **Los colores de la marca** (paleta del nuevo proyecto).
> 2. 🧱 **Qué componentes debe manejar el `page.tsx`** (Hero, Productos, etc.).
> 3. 🔤 **Qué tipografía usar** — desde Google Fonts o cargada localmente en `app/fonts/`.
>
> Todo lo demás (estructura de archivos, orden de capas del CSS, dónde se inicializa la fuente, organización de `components/`) **se mantiene idéntico**.

---

## 0) Convención de nombres: el `{prefix}`

Cada proyecto usa un **prefijo de marca** como namespace de sus tokens. En el proyecto de referencia el prefijo fue `ruakh`, lo que genera utilidades como `bg-ruakh-primary`, `text-ruakh-text-main`, `border-ruakh-*`.

**Para un proyecto nuevo, reemplaza `{prefix}` por el nombre de la marca** (minúsculas, sin espacios). Ejemplos: `acme`, `nova`, `luma`.

> A lo largo de esta guía, `{prefix}` = nombre de la marca del proyecto nuevo.

---

## 1) `app/globals.css` — el estándar

Este es el **corazón del sistema de diseño**. Se registra la paleta de forma nativa en Tailwind v4 con `@theme`, lo que hace que Tailwind **genere automáticamente** las utilidades `bg-{prefix}-*`, `text-{prefix}-*`, `border-{prefix}-*` y todas sus variantes (`hover:`, `md:`, etc.).

### Orden de las secciones (obligatorio y fijo)

1. `@import "tailwindcss";`
2. `@theme { … }` → **Design Tokens** (colores, radios, sombras).
3. **BASE** → estilos globales del documento (`html`, `body`).
4. `@layer components { … }` → **primitivos multi-propiedad** (botones, cards, badges).
5. `@layer utilities { … }` → **personalizaciones extra** (scrollbar, debug borders, animaciones utilitarias).
6. `@keyframes { … }` → **animaciones**.

### Plantilla base mínima

Esto es lo que **siempre existe al iniciar**. El resto (component primitives, animaciones específicas) se va agregando con el tiempo según cada proyecto.

```css
@import "tailwindcss";

/* =========================================================
   🎨 DESIGN TOKENS — Registro nativo en Tailwind v4
   Genera automáticamente utilidades: bg-{prefix}-*, text-{prefix}-*,
   border-{prefix}-*, y todas sus variantes.
   ========================================================= */

@theme {
  /* ⬜ FONDOS Y SUPERFICIES */
  --color-{prefix}-main:     #FFFFFF; /* Fondo principal de toda la página */
  --color-{prefix}-surface:  #F8FAFC; /* Fondo sutil para tarjetas o secciones secundarias */

  /* 🎯 MARCA / CATEGORÍAS */
  --color-{prefix}-primary:   #______; /* Color principal de marca */
  --color-{prefix}-secondary: #______; /* Acento / estado hover */
  --color-{prefix}-accent:    #______; /* Color de énfasis / insignias */

  /* 📄 TIPOGRAFÍA (colores de texto) */
  --color-{prefix}-text-main:  #2D3748; /* Texto principal oscuro */
  --color-{prefix}-text-muted: #718096; /* Texto secundario / descripciones */
  --color-{prefix}-text-light: #FFFFFF; /* Texto sobre superficies de color */

  /* 📐 BORDER RADIUS (enfoque suave) */
  --radius-{prefix}-sm: 8px;
  --radius-{prefix}-md: 16px;
  --radius-{prefix}-lg: 24px;

  /* ✨ SOMBRAS */
  --shadow-{prefix}-sm: 0 2px 10px rgba(0, 0, 0, 0.08);
  --shadow-{prefix}-md: 0 8px 24px rgba(0, 0, 0, 0.12);
}

/* =========================================================
   BASE — Estilos globales del documento
   ========================================================= */

html {
  scroll-behavior: smooth;
}

body {
  background-color: var(--color-{prefix}-main);
  color: var(--color-{prefix}-text-main);
}

/* =========================================================
   COMPONENT PRIMITIVES — Patrones multi-propiedad
   ========================================================= */

@layer components {
  /* Se agregan con el tiempo: botones, cards, badges, etc.
     Ejemplo de patrón estándar: */
  .btn-{prefix}-primary {
    background-color: var(--color-{prefix}-primary);
    color: var(--color-{prefix}-text-light);
    padding: 12px 24px;
    border-radius: var(--radius-{prefix}-md);
    font-weight: 600;
    transition: all 0.3s ease;
  }

  .btn-{prefix}-primary:hover {
    background-color: var(--color-{prefix}-secondary);
    transform: translateY(-2px);
    box-shadow: var(--shadow-{prefix}-md);
  }
}

/* =========================================================
   UTILITIES — Personalizaciones extras
   ========================================================= */

@layer utilities {
  /* Scrollbar personalizado — adaptado a los tonos de la marca */
  .custom-scrollbar::-webkit-scrollbar         { width: 8px; }
  .custom-scrollbar::-webkit-scrollbar-track   { background: var(--color-{prefix}-surface); }
  .custom-scrollbar::-webkit-scrollbar-thumb   {
    background-color: var(--color-{prefix}-primary);
    border-radius: 10px;
    border: 2px solid var(--color-{prefix}-surface);
    background-clip: content-box;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: var(--color-{prefix}-secondary);
  }

  /* Debug borders — útiles durante el maquetado */
  .debug-border-red   { border: 2px dashed #ff0000; }
  .debug-border-green { border: 2px dashed #4ade80; }
  .debug-border-blue  { border: 2px dashed #0000ff; }
}

/* =========================================================
   ANIMACIONES
   ========================================================= */

@keyframes {prefix}-fade-in-up {
  from { opacity: 0; transform: translateY(15px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

### Reglas del CSS (no negociables)

- ✅ **Todos** los colores se declaran una sola vez en `@theme`. Nunca escribas hex sueltos en los componentes; usa siempre `var(--color-{prefix}-*)` o las utilidades generadas (`bg-{prefix}-*`).
- ✅ El prefijo `--color-*`, `--radius-*`, `--shadow-*` es lo que activa la generación automática de utilidades en Tailwind v4. **Respeta esos prefijos exactos.**
- ✅ Patrones de **una sola clase con varias propiedades** (botón, card) → `@layer components`.
- ✅ Ayudas y personalizaciones sueltas (scrollbar, debug, helpers de animación) → `@layer utilities`.
- ❌ **La tipografía NO se inicializa aquí.** Ver sección 3.

---

## 2) Estructura de carpetas del proyecto

```
app/
  [locale]/            # (si el proyecto es multi-idioma; si no, va directo en app/)
    layout.tsx         # Root layout — aquí se aplica la fuente
    page.tsx           # Home — ensambla las secciones
  fonts/
    fonts.ts           # Definición de la(s) fuente(s)
    {archivo}.ttf      # Fuente local (solo si NO se usa Google Fonts)
  globals.css          # Design tokens + capas (sección 1)

components/
  home/                # Secciones de la landing / home
    hero/              # Sub-feature con varios componentes
    products/
    AboutUs.tsx
    Contact.tsx
  layout/              # Estructura persistente (Navbar, Footer, etc.)
  products/            # Feature "productos" (detalle, cards, breadcrumbs)
  seo/                 # JsonLd y helpers de SEO
  feedback/            # Loaders, spinners, estados visuales
```

### Estándar de `components/`

- 📁 **Agrupar por feature/dominio**, no por tipo. Ej.: todo lo del home vive en `components/home/`.
- 📁 **Subcarpetas cuando una feature tiene varios componentes.** Ej.: `home/hero/` contiene `HeroSection.tsx` + `MobileImageSlider.tsx`.
- 📁 Carpetas transversales fijas: `layout/` (Navbar, Footer, switchers), `seo/` (JsonLd), `feedback/` (loaders).
- 📄 Componentes en **PascalCase** (`HeroSection.tsx`, `ProductCard.tsx`).
- 🔗 Imports con alias `@/components/...` (configurado en `tsconfig.json`).

> Al iniciar un proyecto solo se crean las carpetas que se necesiten según las secciones del `page.tsx`. El resto se agrega cuando aparezca la feature.

---

## 3) Tipografía — se inicializa en `layout.tsx`, NO en `globals.css`

**Regla clave:** la fuente se define en `app/fonts/fonts.ts` y se **aplica al `<body>` en el `layout.tsx`** mediante `className`. Nunca se declara `font-family` en `globals.css`.

Hay **dos opciones** según lo que indique el usuario:

### Opción A — Fuente local (archivo en `app/fonts/`)

Cuando el usuario entrega un archivo (`.ttf`, `.woff2`, etc.), se coloca en `app/fonts/` y se carga con `next/font/local`.

```ts
// app/fonts/fonts.ts
import localFont from 'next/font/local';

export const brandFont = localFont({
  src: './{archivo}.ttf',
  variable: '--font-{prefix}',
  display: 'swap',
});
```

### Opción B — Google Fonts

Cuando el usuario indica una fuente de Google, se usa `next/font/google` (sin archivos locales).

```ts
// app/fonts/fonts.ts
import { Inter } from 'next/font/google';

export const brandFont = Inter({
  subsets: ['latin'],
  variable: '--font-{prefix}',
  display: 'swap',
});
```

### Aplicación en `layout.tsx` (igual para ambas opciones)

```tsx
import { brandFont } from '../fonts/fonts'
import '../globals.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="scroll-smooth">
      <body
        className={`bg-{prefix}-main text-{prefix}-text-main antialiased custom-scrollbar ${brandFont.className}`}
      >
        {/* Providers, Navbar, main, Footer... */}
        <main>{children}</main>
      </body>
    </html>
  )
}
```

**Puntos del `<body>` que se mantienen estándar:**
- `bg-{prefix}-main` y `text-{prefix}-text-main` → colores base desde los tokens.
- `antialiased` → suavizado de fuente.
- `custom-scrollbar` → scrollbar de marca (definido en `globals.css`).
- `${brandFont.className}` → **así se aplica la tipografía**.

---

## 4) `page.tsx` — ensamblado de secciones

El `page.tsx` es un **contenedor limpio** que ordena las secciones dentro de un `<main>`. Los componentes concretos los indica el usuario para cada proyecto.

```tsx
// Ejemplo con las secciones que el usuario solicite
import HeroSection from '@/components/home/hero/HeroSection'
import Products from '@/components/home/products/Products'
import AboutUs from '@/components/home/AboutUs'
import Contact from '@/components/home/Contact'

export default function Home() {
  return (
    <main className="w-full bg-{prefix}-main min-h-screen flex flex-col">
      <HeroSection />
      <Products />
      <AboutUs />
      <Contact />
    </main>
  )
}
```

**Estándar del `<main>`:** `w-full bg-{prefix}-main min-h-screen flex flex-col`.

> **Nota sobre JsonLd / SEO:** el `<JsonLd data={...} />` y demás lógica de SEO **NO se contemplan al iniciar el proyecto**. Se agregan más adelante, cuando la data del sitio esté lista. Al arrancar, el `page.tsx` solo ensambla las secciones visuales.

---

## 5) Checklist de arranque para un proyecto nuevo

Cuando el usuario proporcione las **3 entradas** (colores, componentes del `page.tsx`, tipografía), seguir este orden:

- [ ] **1. Definir el `{prefix}`** con el nombre de la marca.
- [ ] **2. `app/globals.css`**: pegar la plantilla base y **reemplazar los colores** en `@theme` con la paleta del proyecto. Mantener el orden de capas.
- [ ] **3. Tipografía**: crear `app/fonts/fonts.ts` con Opción A (local) u Opción B (Google Fonts), según indique el usuario.
- [ ] **4. `layout.tsx`**: aplicar `${brandFont.className}` + `bg-{prefix}-main text-{prefix}-text-main antialiased custom-scrollbar` en el `<body>`. Importar `../globals.css`.
- [ ] **5. `page.tsx`**: ensamblar dentro del `<main className="w-full bg-{prefix}-main min-h-screen flex flex-col">` las secciones que pidió el usuario. **Sin JsonLd todavía.**
- [ ] **6. `components/`**: crear solo las subcarpetas necesarias para esas secciones (`home/`, sub-features, `layout/`).
- [ ] **7. Verificar** que las utilidades `bg-{prefix}-*` / `text-{prefix}-*` se generen y rendericen correctamente.

---

## 6) Recordatorio importante sobre Next.js

Si el proyecto usa una versión de Next.js con convenciones propias (rutas, APIs, estructura de archivos que difieren de lo conocido), **leer primero la guía correspondiente en `node_modules/next/dist/docs/` antes de escribir código** y respetar los avisos de deprecación. No asumir APIs de memoria.

---

### Resumen en una línea

> **Colores → `@theme` en `globals.css`** · **Fuente → `fonts.ts` aplicada en `layout.tsx`** · **Secciones → `<main>` en `page.tsx`** · **Componentes → agrupados por feature en `components/`.**
