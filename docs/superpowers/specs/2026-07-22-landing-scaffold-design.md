# Landing Page Scaffold — El Ladito Ibarra

**Fecha:** 2026-07-22
**Base:** `docs/GUIA-ESTANDAR-NUEVO-PROYECTO.md`
**Stack:** Next.js 16.2.11 (App Router) · React 19 · Tailwind v4 · pnpm

## Contexto
El Ladito Ibarra es una heladería de paila (postre tradicional de Ibarra, Ecuador).
Esta fase entrega **solo el scaffold de la Landing Page** con las 5 secciones como
placeholders mínimos. El diseño detallado de cada sección (empezando por el Hero) se
aborda después, sección por sección.

## Las 3 entradas de la guía
1. **Colores** (paleta de marca):
   | Token | Hex | Origen |
   |---|---|---|
   | `--color-elladito-main` | `#FEFEFE` | Background |
   | `--color-elladito-primary` | `#F29201` | Primary |
   | `--color-elladito-secondary` | `#EDD9B3` | Secondary |
   | `--color-elladito-text-main` | `#211E1B` | Black |
   | `--color-elladito-surface` | `#FBF4E7` | derivado (crema clara para cards) |
   | `--color-elladito-text-muted` | `#6B655E` | derivado del negro |
   | `--color-elladito-text-light` | `#FEFEFE` | texto sobre superficies de color |
2. **Secciones del `page.tsx`:** Hero, About Us, Reviews, Menu, Contáctanos.
3. **Tipografía (Google Fonts, Opción B):**
   - **Prata** → `--font-elladito-serif` (weight 400) — H1 y títulos.
   - **Archivo** → `--font-elladito-sans` (weights 400–700) — nav, eyebrow, cuerpo, CTA.

## Prefijo
`elladito` → utilidades `bg-elladito-*`, `text-elladito-*`, `border-elladito-*`.

## Arquitectura de archivos
```
app/
  globals.css        # @theme tokens + BASE + @layer components + @layer utilities + @keyframes
  fonts/fonts.ts     # Prata + Archivo (next/font/google)
  layout.tsx         # aplica fuentes en <body> + tokens base + metadata
  page.tsx           # <main> ensambla las 5 secciones
components/home/
  hero/HeroSection.tsx
  reviews/Reviews.tsx
  menu/Menu.tsx
  AboutUs.tsx
  Contact.tsx
```

## Reglas heredadas de la guía (no negociables)
- Colores solo en `@theme`; en componentes usar `bg-elladito-*` / `var(--color-elladito-*)`.
- Orden fijo del CSS: `@import` → `@theme` → BASE → `@layer components` → `@layer utilities` → `@keyframes`.
- Tipografía se inicializa en `layout.tsx` (nunca `font-family` en `globals.css`).
- `<main className="w-full bg-elladito-main min-h-screen flex flex-col">`.
- Sin JsonLd / SEO en esta fase.

## Placeholders de sección
Cada componente exporta por defecto un `<section id="...">` con eyebrow + título +
subtítulo usando los tokens de marca. Estructura mínima lista para rediseñar.

## Fuera de alcance
- Contenido/diseño final de las secciones.
- SEO / JsonLd, i18n, Navbar/Footer, imágenes reales.
