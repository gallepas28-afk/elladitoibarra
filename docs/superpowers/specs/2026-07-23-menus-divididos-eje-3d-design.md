# Sección "Menús Divididos con Eje 3D" — El Ladito Ibarra

**Fecha:** 2026-07-23
**Reemplaza:** el placeholder actual de `components/home/menu/Menu.tsx`
**Stack:** Next.js 16.2.11 (App Router) · React 19 · Tailwind v4 · Framer Motion 12 · R3F 9 / drei 10

## Contexto

El Ladito Ibarra tiene dos pilares de negocio: la cafetería (desayunos) y la
heladería (helados de paila). Esta sección los confronta visualmente en una
composición *split-screen* unida por un eje central tridimensional —
la paila familiar — que rinde homenaje a la tradición y mantiene la coherencia
interactiva con el Hero.

Es la cuarta sección de la landing (`#menu`), a la que ya apunta el enlace
"Menú" del Navbar y los dos CTAs del Hero.

## Alcance

**Entra:**
- La sección `#menu` completa: encabezado, split-screen, paila 3D, hover, animaciones.
- Optimización del `.glb` de la paila.
- Dos rutas mockup mínimas: `/menu/desayunos` y `/menu/helados`.

**No entra (spec propio, más adelante):**
- El contenido real de las cartas (platos, descripciones, precios) y el diseño
  de las páginas de categoría. Las rutas se crean solo para que los CTAs no den 404.

## Decisiones tomadas

| Tema | Decisión | Motivo |
|---|---|---|
| Comportamiento en móvil | Tarjetas apiladas, **siempre expandidas** | No existe hover táctil. El patrón "tap para expandir" hace que el usuario toque la foto esperando navegar y sienta el enlace roto. |
| Destino de "Ver Menú" | `/menu/desayunos` y `/menu/helados` | Rutas propias, indexables y compartibles por WhatsApp. |
| Contenido de esas rutas | Mockup base | El contenido de carta es un proyecto aparte. |
| Paila 3D | Decorativa: flota y autorota, **no captura el puntero** | Está sobre el canal entre dos zonas clicables; si capturara el mouse, cancelaría el hover al cruzar de una tarjeta a otra. |
| 3D en móvil | Sí, con montaje diferido | Coherencia visual en todo el tráfico; el costo se paga solo si el usuario llega a scrollear hasta la sección. |
| Arquitectura | Espejo del Hero: sección + datos + tarjeta + visor 3D aislado | Reusa un patrón ya probado en el repo y permite `dynamic import` del 3D. |
| Banda oscura en hover | **Título Prata + descripción Archivo**, ambos visibles | El brief escrito lo pide y conserva el hilo tipográfico de marca. Resuelve la contradicción con el mockup, que mostraba solo la descripción. |

## Arquitectura de archivos

```
components/home/menu/
  Menu.tsx              modificado  — sección, h2, grid, scroll reveal
  menus.ts              nuevo       — datos de las 2 categorías
  MenuCard.tsx          nuevo       — una tarjeta, instanciada ×2
  PailaModelViewer.tsx  nuevo       — canvas 3D aislado (dynamic, ssr:false)
app/menu/[categoria]/
  page.tsx              nuevo       — mockup base
public/home/menus/
  paila_menus.glb       reemplazado — optimizado
```

Cada unidad tiene un propósito único:

- **`menus.ts`** — fuente única de verdad de las dos categorías. Es también lo
  que alimenta `generateStaticParams` de la ruta, así que el slug, el título y
  la descripción no se duplican en dos lugares.
- **`MenuCard.tsx`** — todo el estado de hover/focus y la coreografía de una
  tarjeta. No sabe nada de la paila ni del grid.
- **`PailaModelViewer.tsx`** — la escena 3D. No sabe nada del layout.
- **`Menu.tsx`** — compone: encabezado, grid, reveal de entrada y posicionamiento
  de la paila.

### Forma de `menus.ts`

```ts
export type MenuCategoria = {
  slug: "desayunos" | "helados";
  titulo: string;        // Prata, sobre la foto
  descripcion: string;   // Archivo, revelada en hover
  imagen: string;
  alt: string;
  /** Dirección de entrada del reveal por scroll. */
  desde: "izquierda" | "derecha";
};
```

Dos entradas:

| slug | titulo | descripcion | imagen |
|---|---|---|---|
| `desayunos` | Desayunos de Casa | Deliciosos desayunos como hechos en casa. | `/home/menus/menu_desayunos.png` |
| `helados` | Helados de Paila | Helados artesanales hechos con fruta 100% naturales, sin químicos. | `/home/menus/menu_helados.png` |

## Diseño visual

### Contenedor

- `<section id="menu">` sobre `bg-elladito-secondary` (#EDD9B3).
- `py-20 lg:py-28`, `px-6 lg:px-14`, contenido a `max-w-330` — el mismo ancho
  que Navbar y Hero, para que los bordes coincidan verticalmente con el resto
  del sitio.
- `overflow-x-clip`. Sin esto, el desplazamiento lateral del reveal genera
  scroll horizontal en toda la página.

### Encabezado

Un único `h2` centrado: **"¡Algo rico, que debes probar!"**, en `font-serif`
(Prata), `text-elladito-text-main` (#211E1B), `text-3xl md:text-5xl`,
con `mb-12 lg:mb-16`.

Se elimina el eyebrow naranja ("MENÚ") que tiene hoy el placeholder: el brief
no lo pide y, sobre el fondo crema, el naranja pequeño compite con los dos
CTAs naranjas de las tarjetas.

### Grid

- `grid-cols-1 gap-10` en móvil; `lg:grid-cols-2 lg:gap-16` desde 1024px.
- El gap de desktop es el canal vertical que deja ver el crema del fondo.

### Tarjetas

- Altura común fija: `h-[68vh] max-h-[520px]` en móvil,
  `lg:h-[72vh] lg:max-h-[680px] lg:min-h-[480px]`.
- `next/image` con `fill` + `object-cover` + `sizes="(max-width: 1024px) 100vw, 50vw"`.
- Es obligatorio fijar la altura: las dos fotos tienen ratios distintos
  (945×1296 y 922×1144), así que dejarlas fluir por su ratio nativo las
  dejaría desalineadas.
- `rounded-elladito-md` (16px), `overflow-hidden`. Coherente con el "enfoque
  suave" del sistema de tokens y con las tarjetas del Hero.
- Sin `priority`: la sección está por debajo del pliegue.

### Banda oscura (overlay)

- `bg-elladito-text-main/70` + `backdrop-blur-sm` → el efecto glass del brief.
- Ancho completo de la tarjeta, `px-6 py-5`.
- Título en `font-serif`, `text-elladito-text-light`, `text-2xl lg:text-4xl`.
- Descripción en `font-sans`, peso regular, `text-elladito-text-light`,
  `text-base lg:text-lg`.

### CTA "Ver Menú"

Pill naranja en el tercio inferior de la tarjeta: `bg-elladito-primary`,
`rounded-full`, `font-sans font-semibold`, texto blanco, centrado.
Reutiliza los valores de `.btn-elladito-primary` de `globals.css`.

## Interacción

### La tarjeta entera es el enlace

Cada tarjeta es un `<Link>` de `next/link` a `/menu/{slug}`. El pill "Ver Menú"
es un `<span>` estilizado **dentro** del link, no un `<a>` anidado: un ancla
dentro de otra es HTML inválido y rompe la navegación por teclado.

El estado expandido se dispara con `onHoverStart`/`onHoverEnd` **y con**
`onFocus`/`onBlur`, de modo que quien navega con Tab ve exactamente lo mismo
que quien usa el mouse. El link lleva `focus-visible` con anillo visible.

### Ascenso de la banda — `layout` de Framer Motion

La tarjeta es un `flex-col` cuya justificación pasa de `justify-center`
(reposo) a `justify-start` (expandido). La banda lleva el prop `layout` y
Framer mide ambas posiciones y anima la diferencia con un spring
`{ type: "spring", stiffness: 120, damping: 22 }` — bajo stiffness y alto
damping, movimiento suave sin rebote, como pide el brief.

Se elige `layout` en vez de un `translateY` con un valor fijo porque el valor
fijo quedaría desincronizado si cambia la altura de la tarjeta o el largo del
copy. Con `layout` la animación sigue siendo correcta sola.

### Revelado del copy

La descripción entra por `AnimatePresence` **dentro** de la banda. Su aparición
es lo que hace crecer la banda, y ese crecimiento es lo que empuja el título
hacia arriba: el movimiento tiene una causa visible, no es una traslación
arbitraria.

El CTA aparece con `opacity 0→1` y `y: 12→0`, con `delay: 0.12s` respecto a la
descripción. Ese es todo el stagger: título → descripción → botón.

### Estado en móvil

Por debajo de `lg`, la tarjeta se renderiza directamente en estado expandido
(banda arriba con título y descripción, CTA visible) y no responde a hover.

El estado que consume la tarjeta es uno solo:

```ts
const expandida = esDesktop ? activa : true;
```

donde `activa` es el estado de hover/focus y `esDesktop` viene de
`window.matchMedia("(min-width: 1024px)")` a través de un hook con listener,
para que el cambio de breakpoint o una rotación de pantalla se reflejen sin
recargar. No se usa *user agent*.

**`esDesktop` arranca en `true`**, y la corrección se aplica en un
*layout effect* (antes del primer pintado), no en un `useEffect`.

El servidor no conoce el ancho de pantalla, así que hay que elegir un supuesto.
Suponer *desktop* hace que el HTML de SSR sea el estado **colapsado**, que es
el correcto para quien tiene hover. El supuesto contrario introduce un defecto
visible: la tarjeta se hidrataría expandida y se colaparía sola, y como la
descripción entra y sale con `AnimatePresence`, ese colapso **se animaría** —
un parpadeo de ~250 ms en cada carga de escritorio.

El costo es el caso sin JavaScript, donde se ve foto y título pero no la
descripción ni el pill. Es aceptable: la tarjeta entera es un `<Link>` con
`aria-label`, así que sigue navegando, y el pill es `aria-hidden` decorativo.

## Entrada por scroll

`whileInView` con `viewport={{ once: true, amount: 0.3 }}`:

- Tarjeta izquierda: `x: -80 → 0`, `opacity: 0 → 1`.
- Tarjeta derecha: `x: +80 → 0`, `opacity: 0 → 1`.
- Paila: `opacity: 0 → 1`, `scale: 0.9 → 1`, con `delay: 0.25s` — el
  "encuentro" de las fotos se lee antes que el eje que las une.

Con `useReducedMotion` de Framer: si el sistema pide movimiento reducido, todo
se resuelve en fades y nada se traslada. Aplica tanto al reveal como al hover.

## La paila 3D

`PailaModelViewer.tsx` se carga con `dynamic(..., { ssr: false })`, igual que
`HeroModelViewer`. Se posiciona `absolute` sobre el canal central,
`width: clamp(150px, 17vw, 250px)`, `z-10`, desbordando ligeramente sobre ambas
fotos — es lo que la hace leer como puente y no como separador.

En móvil ocupa la misma posición lógica: centrada entre las dos tarjetas
apiladas, superpuesta al gap.

Diferencias deliberadas con el visor del Hero:

| | Hero | Menú |
|---|---|---|
| `OrbitControls` | Sí, arrastrable | **No.** El canvas lleva `pointer-events-none`. |
| Rotación | `autoRotate` de OrbitControls | `useFrame` rotando el grupo en Y |
| `ContactShadows` | Sí | **No.** No hay suelo; la paila flota sobre un hueco y una sombra de contacto se leería como error. |
| Montaje | Inmediato (está en el pliegue) | Diferido con `IntersectionObserver` |

Se mantienen de `HeroModelViewer`: `Float`, `Center`, normalización de escala
vía `Box3`, `Environment preset="studio"` (que el Hero ya habrá cacheado) y el
mismo esquema de luces (key cálida + fill).

Mientras el modelo carga no se muestra spinner: es un elemento decorativo, y un
spinner en el canal central llamaría más la atención que el propio modelo.
El canvas simplemente aparece con su fade cuando está listo.

## Assets

### `paila_menus.glb`

**Pesa 13.9 MB.** Para comparar: los 7 modelos del Hero suman 7.5 MB *después*
de optimizar.

Debe pasar por el proceso ya documentado en
[`docs/OPTIMIZACION-MODELOS-3D.md`](../../OPTIMIZACION-MODELOS-3D.md):
Draco para geometría + WebP con `--texture-size 1024` para texturas.

- **Antes de tocar nada**, respaldar el original **fuera** de `public/`.
- **Objetivo: ≤1.5 MB.** No es bloqueante: si no baja de ahí, se reporta el
  peso final y el usuario decide si se sigue igual o se replantea el asset.
  La implementación no se detiene sola.

### Fotografías

`menu_desayunos.png` (397 KB) y `menu_helados.png` (390 KB) se sirven con
`next/image`, que las convierte a AVIF/WebP y genera los tamaños por
breakpoint automáticamente. No requieren preprocesado.

## Rutas mockup

`app/menu/[categoria]/page.tsx`, con `generateStaticParams` alimentado desde
`menus.ts` — el mismo archivo que ya define slug, título y descripción, así que
el dato no se duplica.

Contenido de la página:
- El título de la categoría en Prata.
- Un texto de "carta en preparación".
- Un enlace de vuelta a `/#menu`.

`notFound()` para cualquier `categoria` que no esté en `menus.ts`.

⚠️ **En Next 16 `params` es una `Promise` y hay que hacer `await`.** Antes de
escribir esta página hay que leer los docs en `node_modules/next/dist/docs/`,
como manda [`AGENTS.md`](../../../AGENTS.md).

## Accesibilidad

- La tarjeta completa es un link con nombre accesible (`aria-label` explícito
  del tipo "Ver menú de Desayunos de Casa").
- El estado expandido responde a `focus` igual que a `hover`.
- La descripción y el CTA existen en el DOM en móvil siempre; en desktop entran
  y salen con `AnimatePresence`, pero nunca son la única vía de acceso al
  destino — la tarjeta entera navega.
- El canvas 3D es decorativo: `aria-hidden="true"` y `pointer-events-none`.
- `useReducedMotion` respetado en todas las animaciones.

## Verificación

Al terminar, comprobar:

1. `pnpm build` pasa sin errores ni warnings nuevos.
2. Se reporta el peso final de `paila_menus.glb` en `public/`. Si supera
   1.5 MB, se consulta antes de dar la sección por terminada.
3. Sin scroll horizontal en la página a 375px, 768px y 1440px.
4. Tab llega a ambas tarjetas, el estado expandido aparece con foco, y Enter
   navega a la ruta correcta.
5. `/menu/desayunos` y `/menu/helados` responden 200; `/menu/otra-cosa` da 404.
6. Con "reducir movimiento" activado en el sistema, nada se traslada.
7. En móvil las dos tarjetas se ven expandidas sin necesidad de interacción.
