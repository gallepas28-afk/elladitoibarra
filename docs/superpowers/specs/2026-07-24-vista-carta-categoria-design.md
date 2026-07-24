# Vista Dinámica de Carta — `/menu/[categoria]` — El Ladito Ibarra

**Fecha:** 2026-07-24
**Reemplaza:** el mockup "Carta en preparación" de `app/menu/[categoria]/page.tsx`
**Stack:** Next.js 16.2.11 (App Router) · React 19 · Tailwind v4 · Framer Motion 12 · react-icons

## Contexto

Los CTAs de la sección de menús del home llevan a `/menu/desayunos` y
`/menu/helados`, que hoy son un mockup. Esta vista los convierte en una
vitrina premium interactiva: chips fotográficos para cambiar de categoría,
banner con el título, y una galería de 3 columnas donde la exploración
("Ver") y la decisión ("Agregar") coexisten, con el producto activo
retenido en pantalla mediante un "efecto elevador".

## Alcance

**Entra:**
- La vista completa de categoría: fondo oscuro, chips, banner, galería de
  3 columnas con elevador, tarjeta de enfoque con precio/Agregar/favorito,
  adaptación móvil, estado vacío para categorías sin productos.
- Tokens de color nuevos y comportamiento no-sticky del Navbar en esta ruta.
- Catálogo de datos (`productos.ts`) con vainilla y chocolate.

**No entra (specs futuros):**
- Carrito real, contador, checkout o pedido por WhatsApp — "Agregar" es
  solo visual en esta fase.
- Persistencia de favoritos (localStorage/backend) — favoritos son estado
  de sesión.
- Productos de la categoría Desayunos — mostrará el estado vacío hasta que
  se carguen datos y assets.
- Tematización oscura del Navbar (sigue blanco; solo cambia el sticky).

## Decisiones tomadas

| Tema | Decisión | Motivo |
|---|---|---|
| CTA "Agregar" | Visual: feedback "✓ Agregado" ~1.2 s, sin carrito | El sistema de pedidos es un proyecto aparte. |
| Catálogo | Diseñado para N productos; arranca con 2 | Impares a la izquierda, pares a la derecha. Agregar sabores = solo tocar `productos.ts` + assets. |
| Desayunos | Mismo shell + estado vacío elegante | La galería aparece sola cuando haya datos, sin tocar código. |
| Móvil | Protagonista a ancho completo + carrusel horizontal debajo | 3 columnas son ilegibles a 375px; el carrusel con `snap-x` es el patrón táctil natural. |
| Elevador | **Opción A:** sticky + parallax sutil | El sticky garantiza que el CTA nunca sale del viewport (objetivo del brief); `useScroll`+`useTransform`+`useSpring` aporta la sensación táctil. Con catálogo corto simplemente no se mueve. |
| Navbar en esta ruta | Deja de ser sticky (estático, se va con el scroll) | Pedido explícito. Vía `usePathname()` en `Navbar.tsx`, que ya es client component. |
| Columnas laterales | Muestran TODO el catálogo siempre; el activo se atenúa con "Seleccionado" | Es la descripción literal del brief y mantiene las columnas balanceadas con pocos productos. |
| Favoritos | `Set<string>` en el orquestador, sesión solamente | YAGNI; persistencia después. |

## Tokens nuevos (`app/globals.css`, bloque `@theme`)

```css
--color-elladito-dark-brown: #1C0C04; /* Fondo de la vista de carta */
--color-elladito-ink:        #080D11; /* Banner divisor y botón de favorito */
```

Generan `bg-elladito-dark-brown`, `bg-elladito-ink`, `text-elladito-ink`, etc.

## Datos — `components/carta/productos.ts`

Espejo del patrón de `menus.ts` (fuente única de verdad):

```ts
import type { SlugCategoria } from "@/components/home/menu/menus";

export type Producto = {
  id: string;             // "vainilla" — clave de crossfade y favoritos
  nombre: string;         // "Vainilla" — Prata en overlays
  copy: string;           // propuesta de valor corta — Archivo
  precio: string;         // "$2.50" — badge circular naranja
  imagenCatalogo: string; // /menus/sabor_vainilla.png (583×875)
  imagenDetalle: string;  // /menus/vainilla_select.png (583×875)
  alt: string;
};

export const productosPorCategoria: Record<SlugCategoria, Producto[]>;
```

Contenido inicial:
- `helados`: **Vainilla** (copy del brief: "La esencia pura de la vainilla,
  batida a mano en paila de bronce para lograr una textura inigualable.",
  precio "$2.50") y **Chocolate** (copy y precio redactados como borrador
  en el mismo estilo; el usuario los ajusta editando este archivo).
- `desayunos`: `[]` → dispara el estado vacío.

## Arquitectura de archivos

```
app/globals.css                    modificado — 2 tokens nuevos
components/layout/Navbar.tsx       modificado — sticky condicional por ruta
app/menu/[categoria]/page.tsx      modificado — server shell + metadata; delega en CartaCategoria
components/carta/
  productos.ts                     nuevo — catálogo por categoría
  CartaCategoria.tsx               nuevo — orquestador cliente (estado activo,
                                   favoritos, chips, banner, galería/vacío)
  ChipsCategorias.tsx              nuevo — fila de chips fotográficos
  GaleriaProductos.tsx             nuevo — 3 columnas + elevador / móvil carrusel
  TarjetaCatalogo.tsx              nuevo — tarjeta de exploración ("Ver")
  TarjetaEnfoque.tsx               nuevo — tarjeta protagonista (precio,
                                   Agregar, favorito)
```

- `page.tsx` conserva `generateStaticParams`, `dynamicParams = false` y el
  `notFound()`. Añade `generateMetadata` → `"{titulo} — El Ladito Ibarra"`.
  Pasa el `slug` a `CartaCategoria`; el cliente resuelve título y productos
  importando `menus.ts` y `productos.ts`.
- El banner divisor es un div de una línea dentro de `CartaCategoria` — no
  merece archivo propio.

## Diseño visual

### Lienzo

`<main>` con `bg-elladito-dark-brown` (#1C0C04), `min-h-dvh`. El contenido
central respeta `max-w-330` como el resto del sitio; el banner rompe ese
límite (borde a borde).

### Navbar (comportamiento por ruta)

En `Navbar.tsx`, `usePathname()`: si la ruta empieza con `/menu`, el
`<header>` es estático (se va con el scroll); en el resto del sitio sigue
`sticky top-0`. El panel móvil (`fixed`) no cambia. El color del Navbar no
se toca en este spec.

### Chips fotográficos

- Fila horizontal centrada arriba de la vista, `gap` generoso.
- Cada chip: `<Link>` a `/menu/{slug}`, forma ovalada (`rounded-full`,
  `overflow-hidden`), con `opcion_desayunos.png` / `opcion_helados.png`
  (~1500×820) cubriendo el componente completo (`object-cover`).
- Tamaño aproximado: `h-20 lg:h-28`, con `aspect-[9/5]` (las imágenes son
  ~1506×828 ≈ 9:5; `object-cover` absorbe la diferencia exacta).
- Activo: `opacity-100` + `aria-current="page"`.
- Inactivo: `opacity-60`, `hover:opacity-80`, `transition-opacity`.

### Banner divisor

Franja `w-full` (borde a borde, fuera del max-w) en `bg-elladito-ink`
(#080D11), `py-4 lg:py-5`. Título dinámico de la categoría centrado
(`menus.ts → titulo`), en `font-serif` (Prata), `text-elladito-text-light`,
`text-2xl lg:text-4xl`.

### Tarjeta de catálogo (`TarjetaCatalogo`)

- `aspect-[2/3]` (fotos 583×875), `rounded-elladito-md`, `overflow-hidden`.
- Franja superior: degradado `from-black/70 to-transparent` con el nombre
  del sabor en Prata, `text-elladito-text-light`.
- Pill "Ver" en la parte inferior: `bg-elladito-primary`, `rounded-full`,
  Archivo semibold, blanco.
- **Toda la tarjeta es un `<button>`** con `aria-label="Ver {nombre}"`; el
  pill es afordancia visual (`span`), igual que el patrón de MenuCard.
- Producto activo: tarjeta atenuada (`opacity-60`), el pill dice
  "Seleccionado" y el botón queda `disabled`.

### Tarjeta de enfoque (`TarjetaEnfoque`)

- Imagen `imagenDetalle`, `aspect-[2/3]`, `rounded-elladito-md`.
- **Overlay superior** (glass: `bg-elladito-text-main/70` +
  `backdrop-blur-sm`): a la izquierda el nombre en Prata + copy en Archivo
  (`text-sm lg:text-base`); a la derecha, badge circular
  `bg-elladito-primary` con el precio en blanco, Archivo bold.
- **Overlay inferior** (mismo glass): botón "Agregar" pill naranja ancho
  (`flex-1`) + botón circular `bg-elladito-ink` con corazón de react-icons
  (`IoHeartOutline` → `IoHeart` blanco al estar activo).
- Crossfade al cambiar de producto: `AnimatePresence` sobre
  `key={producto.id}`, opacidad + leve Y, ~250 ms.

## Interacción

### "Ver" (cambio de producto activo)

`CartaCategoria` guarda `activoId` (inicial: primer producto de la lista —
determinista, sin riesgo de hydration mismatch). Clic en una tarjeta de
catálogo → `setActivoId`, crossfade en el centro. La tarjeta activa queda
deshabilitada y marcada.

### "Agregar" (visual)

Estado local en `TarjetaEnfoque`: al clic, el label pasa a "✓ Agregado"
durante ~1.2 s (timeout limpiado en unmount) y vuelve a "Agregar".
`whileTap` con scale para el feedback táctil. Sin carrito.

### Favorito

- `favoritos: Set<string>` vive en `CartaCategoria` (sobrevive al cambio
  de producto activo dentro de la sesión).
- Botón circular con `aria-pressed` y
  `aria-label="Guardar {nombre} en favoritos"`.
- Contorno → relleno blanco sólido al activar, con pop de spring
  (`whileTap` scale + transición corta).

### Elevador (desktop `lg+`)

- Grid `lg:grid-cols-[1fr_1.15fr_1fr]`, `gap` moderado; laterales apilan
  sus tarjetas verticalmente. Distribución por posición 1-based en el
  array: 1ª, 3ª, 5ª… a la izquierda; 2ª, 4ª, 6ª… a la derecha (con 2
  productos: vainilla izquierda, chocolate derecha, como el brief).
- La columna central va en un wrapper `sticky top-6` (el navbar ya no es
  sticky en esta ruta) + `self-start`.
- Dentro del wrapper, `motion.div` con `useScroll({ target: galeriaRef })`
  → `useTransform(scrollYProgress, [0, 1], [0, 40])` → `useSpring`.
  El parallax es un acento de ±40 px dentro del marco sticky.
- `useReducedMotion`: parallax en 0 — queda solo el sticky. El crossfade
  se reduce a fade puro sin Y.
- Con catálogo corto (sin scroll): el sticky no actúa y el transform no se
  mueve; la vista queda estática y correcta.

### Móvil (`<lg`)

- Tarjeta de enfoque a ancho completo (cap `max-w-sm` centrada), en flujo
  normal — **no sticky**: ocuparía todo el viewport.
- Debajo, carrusel horizontal: `overflow-x-auto`, `snap-x snap-mandatory`,
  tarjetas de ~160 px (`snap-start`), scrollbar oculto (patrón de la franja
  del Hero).

### Estado vacío (categoría sin productos)

Centrado sobre el fondo chocolate:
- Eyebrow naranja uppercase "Carta en preparación".
- Texto en `text-elladito-text-light/60` (Archivo).
- Link "Volver al inicio" (`btn-elladito-primary`) a `/#menu`.

## Accesibilidad

- Chip activo: `aria-current="page"`. Tarjetas de catálogo: `<button>` con
  nombre accesible. Favorito: `aria-pressed`.
- `focus-visible` con anillo `outline-elladito-primary` en chips, tarjetas,
  Agregar y favorito.
- Overlays con texto blanco sobre glass oscuro: contraste ya validado en el
  patrón idéntico del home.
- `useReducedMotion` respetado en parallax, crossfade y pops.

## Verificación

Sin runner de tests (constraint del repo): `pnpm lint` + `pnpm build` +
checklist manual **verificada por el usuario en su navegador** (acuerdo de
esta sesión: Claude no instala Playwright ni automatiza navegador salvo
pedido explícito).

1. `pnpm lint` y `pnpm build` pasan; ambas rutas siguen prerenderizadas
   (SSG) y `/menu/otra-cosa` da 404.
2. `/menu/helados`: fondo #1C0C04, chips arriba (helados a opacidad plena),
   banner #080D11 con "Helados de Paila".
3. Vainilla activa por defecto al centro con copy, badge "$2.50", Agregar y
   corazón; laterales muestran vainilla ("Seleccionado", atenuada) y
   chocolate ("Ver").
4. "Ver" en chocolate → crossfade del centro a chocolate; la atenuación
   cambia de tarjeta.
5. "Agregar" muestra "✓ Agregado" ~1.2 s y vuelve. El corazón se rellena
   blanco al clic y persiste al cambiar de producto y volver.
6. Desktop: al scrollear, el centro queda anclado con deriva suave
   (elevador); las laterales fluyen normal.
7. Móvil 375px: protagonista a ancho completo, carrusel horizontal con
   snap debajo, sin scroll horizontal de página.
8. `/menu/desayunos`: mismo shell con estado vacío.
9. En `/menu/*` el Navbar se va con el scroll; en `/` sigue sticky.
10. Con "reducir movimiento": sin parallax, crossfade solo de opacidad.
11. Tab recorre chips → tarjetas → Agregar → favorito con anillos visibles.
