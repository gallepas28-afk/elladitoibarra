# Vista Dinámica de Carta `/menu/[categoria]` — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el mockup de `/menu/[categoria]` por la vitrina interactiva del spec: fondo chocolate, chips fotográficos, banner divisor, galería de 3 columnas con efecto elevador, tarjeta de enfoque con precio/Agregar/favorito, móvil con carrusel y estado vacío para categorías sin productos.

**Architecture:** `page.tsx` sigue siendo server component (SSG + 404) y delega en `CartaCategoria`, el orquestador cliente que posee el estado (producto activo, favoritos). `productos.ts` es la fuente única del catálogo. La galería separa desktop (3 columnas, centro sticky + parallax) y móvil (protagonista + carrusel) por CSS. El Navbar pierde el sticky solo en `/menu/*` vía `usePathname`.

**Tech Stack:** Next.js 16.2.11 (App Router) · React 19 · Tailwind v4 · Framer Motion 12 (`useScroll`/`useTransform`/`useSpring`/`AnimatePresence`) · react-icons (io5)

**Spec:** [`docs/superpowers/specs/2026-07-24-vista-carta-categoria-design.md`](../specs/2026-07-24-vista-carta-categoria-design.md)

## Global Constraints

- **No hay runner de tests.** Verificación por tarea: `pnpm lint` + `npx tsc --noEmit` (tareas sin entregable visible) o `pnpm lint` + `pnpm build` (tareas que tocan páginas). **La verificación visual la hace el usuario en su navegador** — acuerdo explícito de esta sesión: **NO instalar Playwright ni automatizar navegador, NO matar procesos de Chrome/navegador bajo ninguna circunstancia.** Puede haber un `pnpm dev` del usuario corriendo en :3000 — no tocarlo.
- **No añadir dependencias.** `framer-motion` y `react-icons` ya están en `package.json`.
- **Los commits NO llevan trailer `Co-Authored-By`** (rompió un deploy en Vercel).
- **Los assets de `public/menus/` deben quedar commiteados** en la primera tarea — en el feature anterior las imágenes quedaron untracked y casi se despliega con imágenes rotas.
- **Tokens nuevos exactos:** `--color-elladito-dark-brown: #1C0C04` y `--color-elladito-ink: #080D11`. El naranja es siempre `--color-elladito-primary` (#F29201) vía tokens/clases existentes — nunca hex sueltos en componentes.
- **Tipografías:** `font-serif` = Prata (títulos/nombres), `font-sans` = Archivo (cuerpo, botones).
- **Copy exacto:** botones "Ver", "Seleccionado", "Agregar", "✓ Agregado"; estado vacío "Carta en preparación"; copy de Vainilla textual del brief (ver Task 2). Títulos de categoría salen de `menus.ts`, nunca retipeados.
- **Breakpoint de corte:** `lg` (1024px).
- **`useReducedMotion` respetado** en parallax, crossfade y pops: con movimiento reducido nada se traslada.
- Los comandos de shell están escritos para **la herramienta Bash (Git Bash)**, no PowerShell.

---

### Task 1: Fundaciones — tokens, assets y Navbar por ruta

**Files:**
- Modify: `app/globals.css` (bloque `@theme`, tras los tokens de marca)
- Modify: `components/layout/Navbar.tsx`
- Commit: `public/menus/*.png` (6 archivos hoy untracked)

**Interfaces:**
- Consumes: nada.
- Produces: clases `bg-elladito-dark-brown`, `bg-elladito-ink`, `text-elladito-ink` (Tailwind las genera de los tokens); Navbar estático en rutas `/menu/*`. Las consumen Tasks 3-5.

- [ ] **Step 1: Agregar los tokens en `app/globals.css`**

Dentro del bloque `@theme`, después de la sección `/* 📄 TIPOGRAFÍA (colores de texto) */` y antes de `/* 📐 BORDER RADIUS */`, insertar:

```css
  /* 🍫 VISTA DE CARTA (/menu/[categoria]) */
  --color-elladito-dark-brown: #1C0C04; /* Fondo chocolate profundo de la carta */
  --color-elladito-ink:        #080D11; /* Banner divisor y botón de favorito */
```

- [ ] **Step 2: Navbar no-sticky en `/menu/*`**

En `components/layout/Navbar.tsx`:

1. Agregar el import (junto a los existentes):

```tsx
import { usePathname } from "next/navigation";
```

2. Dentro del componente, junto al `useState` existente:

```tsx
  const pathname = usePathname();
  /* En la vista de carta (/menu/*) el header viaja con el scroll: esa vista
     es oscura, tiene su propia navegación por chips y un navbar blanco fijo
     rompería la atmósfera. En el resto del sitio sigue sticky. */
  const enCarta = pathname.startsWith("/menu");
```

3. Reemplazar la línea del `<header>`:

```tsx
    <header className="sticky top-0 z-50 h-24 w-full bg-elladito-main">
```

por:

```tsx
    <header
      className={`${
        enCarta ? "relative" : "sticky top-0"
      } z-50 h-24 w-full bg-elladito-main`}
    >
```

El panel móvil y su fondo son `fixed`: no cambian.

- [ ] **Step 3: Verificar lint y build**

```bash
pnpm lint
pnpm build
```

Esperado: ambos limpios; el build sigue listando `/`, `/menu/desayunos`, `/menu/helados`.

- [ ] **Step 4: Commit (incluye los assets)**

```bash
git add app/globals.css components/layout/Navbar.tsx public/menus
git status --short
```

Confirmar que `git status` muestra staged los 6 PNG (`chocolate_select.png`, `opcion_desayunos.png`, `opcion_helados.png`, `sabor_chocolate.png`, `sabor_vainilla.png`, `vainilla_select.png`) además de los dos archivos editados — y nada más. Luego:

```bash
git commit -m "feat(carta): tokens oscuros, assets del catalogo y navbar no sticky en /menu"
```

---

### Task 2: Catálogo — `productos.ts`

**Files:**
- Create: `components/carta/productos.ts`

**Interfaces:**
- Consumes: `type SlugCategoria` de `@/components/home/menu/menus`.
- Produces (lo usan Tasks 3-5):
  - `export type Producto = { id: string; nombre: string; copy: string; precio: string; imagenCatalogo: string; imagenDetalle: string; alt: string }`
  - `export const productosPorCategoria: Record<SlugCategoria, Producto[]>` — `helados` con 2 entradas (vainilla, chocolate, en ese orden), `desayunos` con `[]`.

- [ ] **Step 1: Crear `components/carta/productos.ts`**

El copy de Vainilla es textual del brief. El copy y precio de Chocolate son borrador aprobado en el spec: el usuario los ajusta editando este archivo.

```ts
import type { SlugCategoria } from "@/components/home/menu/menus";

export type Producto = {
  /** Clave estable — se usa para el crossfade y el set de favoritos. */
  id: string;
  /** Nombre corto — Prata en los overlays. */
  nombre: string;
  /** Propuesta de valor de lectura rápida — Archivo. */
  copy: string;
  /** Texto listo para mostrar en el badge, con símbolo incluido. */
  precio: string;
  /** Tarjeta de exploración en las columnas laterales (583×875). */
  imagenCatalogo: string;
  /** Tarjeta protagonista del centro (583×875). */
  imagenDetalle: string;
  alt: string;
};

/* Catálogo de la vista de carta — fuente única de verdad. Agregar un
   producto = añadir una entrada aquí + sus dos imágenes en public/menus/.
   La 1ª, 3ª, 5ª… entrada va a la columna izquierda; la 2ª, 4ª… a la
   derecha. Una categoría con [] muestra el estado "Carta en preparación". */
export const productosPorCategoria: Record<SlugCategoria, Producto[]> = {
  helados: [
    {
      id: "vainilla",
      nombre: "Vainilla",
      copy: "La esencia pura de la vainilla, batida a mano en paila de bronce para lograr una textura inigualable.",
      precio: "$2.50",
      imagenCatalogo: "/menus/sabor_vainilla.png",
      imagenDetalle: "/menus/vainilla_select.png",
      alt: "Helado de paila de vainilla",
    },
    {
      id: "chocolate",
      nombre: "Chocolate",
      copy: "Cacao intenso batido en paila de bronce, con la cremosidad que solo logra el helado artesanal.",
      precio: "$2.50",
      imagenCatalogo: "/menus/sabor_chocolate.png",
      imagenDetalle: "/menus/chocolate_select.png",
      alt: "Helado de paila de chocolate",
    },
  ],
  desayunos: [],
};
```

- [ ] **Step 2: Verificar tipos y lint**

```bash
pnpm lint
npx tsc --noEmit
```

Esperado: sin errores (tsc no imprime nada al pasar).

- [ ] **Step 3: Commit**

```bash
git add components/carta/productos.ts
git commit -m "feat(carta): catalogo de productos por categoria"
```

---

### Task 3: Tarjetas — `TarjetaCatalogo` y `TarjetaEnfoque`

**Files:**
- Create: `components/carta/TarjetaCatalogo.tsx`
- Create: `components/carta/TarjetaEnfoque.tsx`

**Interfaces:**
- Consumes: `type Producto` de `./productos` (Task 2); clases de tokens (Task 1).
- Produces (los usa Task 4):
  - `export default function TarjetaCatalogo({ producto, activo, onVer }: { producto: Producto; activo: boolean; onVer: (id: string) => void })`
  - `export default function TarjetaEnfoque({ producto, favorito, onToggleFavorito }: { producto: Producto; favorito: boolean; onToggleFavorito: (id: string) => void })`
  - `TarjetaEnfoque` NO trae animación de entrada/salida propia: el crossfade lo pone Task 4 envolviéndola en `motion.div` con `key={producto.id}`.

- [ ] **Step 1: Crear `components/carta/TarjetaCatalogo.tsx`**

Decisiones que no deben cambiarse sin motivo: la tarjeta entera es el `<button>` (el pill "Ver" es un `span` decorativo — mismo patrón que MenuCard del home); la activa queda `disabled` y atenuada con label "Seleccionado".

```tsx
"use client";

import Image from "next/image";
import type { Producto } from "./productos";

type Props = {
  producto: Producto;
  /** true cuando este producto es el que está en la tarjeta de enfoque. */
  activo: boolean;
  onVer: (id: string) => void;
};

export default function TarjetaCatalogo({ producto, activo, onVer }: Props) {
  return (
    <button
      type="button"
      onClick={() => onVer(producto.id)}
      disabled={activo}
      aria-label={
        activo ? `${producto.nombre} seleccionado` : `Ver ${producto.nombre}`
      }
      className={`relative block aspect-[2/3] w-full overflow-hidden rounded-elladito-md transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-elladito-primary ${
        activo ? "opacity-60" : "cursor-pointer"
      }`}
    >
      <Image
        src={producto.imagenCatalogo}
        alt={producto.alt}
        fill
        sizes="(max-width: 1024px) 40vw, 25vw"
        className="object-cover"
      />

      {/* Franja superior: degradado que garantiza la legibilidad del nombre
          sobre cualquier fotografía. */}
      <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent px-4 pt-3 pb-8 text-left">
        <p className="font-serif text-lg text-elladito-text-light lg:text-xl">
          {producto.nombre}
        </p>
      </div>

      {/* Pill CTA — afordancia visual; la acción vive en el botón-tarjeta. */}
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-elladito-primary px-6 py-2 font-sans text-sm font-semibold whitespace-nowrap text-elladito-text-light"
      >
        {activo ? "Seleccionado" : "Ver"}
      </span>
    </button>
  );
}
```

- [ ] **Step 2: Crear `components/carta/TarjetaEnfoque.tsx`**

Decisiones fijas: el feedback "✓ Agregado" es estado local con timeout limpiado al desmontar (si el usuario cambia de producto a mitad del feedback, no hay setState sobre un componente muerto); el favorito NO vive aquí — llega por props para sobrevivir a los cambios de producto.

```tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { IoHeart, IoHeartOutline } from "react-icons/io5";
import type { Producto } from "./productos";

/** Duración del feedback visual de "Agregar" (sin carrito en esta fase). */
const AGREGADO_MS = 1200;

type Props = {
  producto: Producto;
  favorito: boolean;
  onToggleFavorito: (id: string) => void;
};

export default function TarjetaEnfoque({
  producto,
  favorito,
  onToggleFavorito,
}: Props) {
  const [agregado, setAgregado] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const manejarAgregar = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setAgregado(true);
    timeoutRef.current = setTimeout(() => setAgregado(false), AGREGADO_MS);
  };

  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-elladito-md">
      <Image
        src={producto.imagenDetalle}
        alt={producto.alt}
        fill
        sizes="(max-width: 1024px) 90vw, 35vw"
        className="object-cover"
      />

      {/* Cabecera de valor: nombre + copy a la izquierda, precio anclado
          a la derecha. Mismo glass que las tarjetas del home. */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-elladito-text-main/70 px-5 py-4 backdrop-blur-sm">
        <div>
          <h2 className="font-serif text-2xl text-elladito-text-light lg:text-3xl">
            {producto.nombre}
          </h2>
          <p className="mt-1 font-sans text-sm text-elladito-text-light/90 lg:text-base">
            {producto.copy}
          </p>
        </div>
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-elladito-primary font-sans text-sm font-bold text-elladito-text-light lg:h-16 lg:w-16 lg:text-base">
          {producto.precio}
        </span>
      </div>

      {/* Pie de acción: Agregar (visual, sin carrito) + favorito. */}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-elladito-text-main/70 px-5 py-4 backdrop-blur-sm">
        <motion.button
          type="button"
          onClick={manejarAgregar}
          whileTap={{ scale: 0.96 }}
          className="flex-1 cursor-pointer rounded-full bg-elladito-primary px-6 py-3 text-center font-sans text-sm font-semibold text-elladito-text-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elladito-text-light lg:text-base"
        >
          {agregado ? "✓ Agregado" : "Agregar"}
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onToggleFavorito(producto.id)}
          aria-pressed={favorito}
          aria-label={`Guardar ${producto.nombre} en favoritos`}
          whileTap={{ scale: 0.85 }}
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-elladito-ink text-elladito-text-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elladito-primary"
        >
          {favorito ? (
            <IoHeart className="h-6 w-6" />
          ) : (
            <IoHeartOutline className="h-6 w-6" />
          )}
        </motion.button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verificar tipos y lint**

```bash
pnpm lint
npx tsc --noEmit
```

Esperado: sin errores.

- [ ] **Step 4: Commit**

```bash
git add components/carta/TarjetaCatalogo.tsx components/carta/TarjetaEnfoque.tsx
git commit -m "feat(carta): tarjetas de catalogo y de enfoque"
```

---

### Task 4: `GaleriaProductos` — 3 columnas, elevador y carrusel móvil

**Files:**
- Create: `components/carta/GaleriaProductos.tsx`

**Interfaces:**
- Consumes: `TarjetaCatalogo`, `TarjetaEnfoque` (Task 3), `type Producto` (Task 2).
- Produces (lo usa Task 5):
  - `export default function GaleriaProductos({ productos, activo, onVer, favoritos, onToggleFavorito }: { productos: Producto[]; activo: Producto; onVer: (id: string) => void; favoritos: ReadonlySet<string>; onToggleFavorito: (id: string) => void })`
  - El estado NO vive aquí: llega todo por props desde `CartaCategoria` (Task 5).

- [ ] **Step 1: Crear `components/carta/GaleriaProductos.tsx`**

Decisiones fijas:
1. Desktop y móvil se separan por CSS (`lg:hidden` / `hidden lg:grid`), no por JS: cero riesgo de hydration mismatch. Eso monta `TarjetaEnfoque` dos veces (una por layout), pero solo una es visible y las imágenes se comparten por caché — coste aceptado por el spec.
2. El elevador es la Opción A del spec: wrapper `sticky top-6 self-start` + deriva de 0→40 px mapeada del progreso de scroll de la galería, amortiguada con `useSpring`. Con `useReducedMotion`, deriva = 0.
3. El crossfade usa `AnimatePresence mode="popLayout"`: el contenedor tiene tamaño estable (mismo `aspect-[2/3]` para todos los productos), así que el elemento saliente puede superponerse sin desplazar el layout. (No confundir con el caso de MenuCard del home, donde `popLayout` falló porque el padre animaba su tamaño.)

```tsx
"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import type { Producto } from "./productos";
import TarjetaCatalogo from "./TarjetaCatalogo";
import TarjetaEnfoque from "./TarjetaEnfoque";

type Props = {
  productos: Producto[];
  activo: Producto;
  onVer: (id: string) => void;
  favoritos: ReadonlySet<string>;
  onToggleFavorito: (id: string) => void;
};

export default function GaleriaProductos({
  productos,
  activo,
  onVer,
  favoritos,
  onToggleFavorito,
}: Props) {
  const reducir = useReducedMotion();
  const galeriaRef = useRef<HTMLDivElement>(null);

  /* Elevador (solo desktop): el sticky garantiza que la tarjeta nunca sale
     del viewport; esta deriva le añade la sensación de moverse "en su
     propio elevador" respondiendo al scroll, no al tiempo. */
  const { scrollYProgress } = useScroll({
    target: galeriaRef,
    offset: ["start start", "end end"],
  });
  const derivaCruda = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const deriva = useSpring(derivaCruda, { stiffness: 60, damping: 20 });

  /* 1ª, 3ª, 5ª… entrada a la izquierda; 2ª, 4ª… a la derecha. */
  const izquierda = productos.filter((_, i) => i % 2 === 0);
  const derecha = productos.filter((_, i) => i % 2 === 1);

  /* El crossfade envuelve a TarjetaEnfoque aquí (no dentro de ella) para
     que el remonte por cambio de `key` también reinicie el feedback local
     de "Agregado". Tamaño del contenedor estable => popLayout es seguro. */
  const enfoque = (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={activo.id}
        initial={{ opacity: 0, y: reducir ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reducir ? 0 : -12 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <TarjetaEnfoque
          producto={activo}
          favorito={favoritos.has(activo.id)}
          onToggleFavorito={onToggleFavorito}
        />
      </motion.div>
    </AnimatePresence>
  );

  return (
    <>
      {/* ===== Móvil: protagonista + carrusel horizontal ===== */}
      <div className="lg:hidden">
        <div className="mx-auto max-w-sm">{enfoque}</div>

        <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {productos.map((producto) => (
            <div key={producto.id} className="w-40 shrink-0 snap-start">
              <TarjetaCatalogo
                producto={producto}
                activo={producto.id === activo.id}
                onVer={onVer}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ===== Desktop: 3 columnas con elevador ===== */}
      <div
        ref={galeriaRef}
        className="hidden lg:grid lg:grid-cols-[1fr_1.15fr_1fr] lg:items-start lg:gap-10"
      >
        <div className="flex flex-col gap-10">
          {izquierda.map((producto) => (
            <TarjetaCatalogo
              key={producto.id}
              producto={producto}
              activo={producto.id === activo.id}
              onVer={onVer}
            />
          ))}
        </div>

        {/* self-start es imprescindible: sin él, el grid estira la celda a
            la altura de la fila y sticky no tiene recorrido que recorrer. */}
        <div className="sticky top-6 self-start">
          <motion.div style={{ y: reducir ? 0 : deriva }}>{enfoque}</motion.div>
        </div>

        <div className="flex flex-col gap-10">
          {derecha.map((producto) => (
            <TarjetaCatalogo
              key={producto.id}
              producto={producto}
              activo={producto.id === activo.id}
              onVer={onVer}
            />
          ))}
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Verificar tipos y lint**

```bash
pnpm lint
npx tsc --noEmit
```

Esperado: sin errores.

- [ ] **Step 3: Commit**

```bash
git add components/carta/GaleriaProductos.tsx
git commit -m "feat(carta): galeria de 3 columnas con efecto elevador"
```

---

### Task 5: Integración — chips, orquestador y página

**Files:**
- Create: `components/carta/ChipsCategorias.tsx`
- Create: `components/carta/CartaCategoria.tsx`
- Modify: `app/menu/[categoria]/page.tsx` (reemplazo completo)

**Interfaces:**
- Consumes: `GaleriaProductos` (Task 4), `productosPorCategoria` (Task 2), `menus`/`MenuCategoria`/`SlugCategoria` de `@/components/home/menu/menus`.
- Produces: la ruta `/menu/[categoria]` completa. `CartaCategoria` recibe `{ categoria: MenuCategoria }` (objeto serializable desde el server component).

- [ ] **Step 1: Crear `components/carta/ChipsCategorias.tsx`**

```tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { menus, type SlugCategoria } from "@/components/home/menu/menus";

/* Imagen de cada chip — vive aquí y no en menus.ts porque es un asset
   exclusivo de esta vista, no de la sección del home. */
const IMAGEN_CHIP: Record<SlugCategoria, string> = {
  desayunos: "/menus/opcion_desayunos.png",
  helados: "/menus/opcion_helados.png",
};

export default function ChipsCategorias({ activa }: { activa: SlugCategoria }) {
  return (
    <nav
      aria-label="Categorías del menú"
      className="flex justify-center gap-4 lg:gap-8"
    >
      {menus.map((categoria) => {
        const esActiva = categoria.slug === activa;
        return (
          <Link
            key={categoria.slug}
            href={`/menu/${categoria.slug}`}
            aria-current={esActiva ? "page" : undefined}
            className={`relative block aspect-[9/5] h-20 overflow-hidden rounded-full transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-elladito-primary lg:h-28 ${
              esActiva ? "opacity-100" : "opacity-60 hover:opacity-80"
            }`}
          >
            <Image
              src={IMAGEN_CHIP[categoria.slug]}
              alt={categoria.titulo}
              fill
              sizes="(max-width: 1024px) 40vw, 260px"
              className="object-cover"
            />
          </Link>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 2: Crear `components/carta/CartaCategoria.tsx`**

```tsx
"use client";

import Link from "next/link";
import { useState } from "react";
import type { MenuCategoria } from "@/components/home/menu/menus";
import ChipsCategorias from "./ChipsCategorias";
import GaleriaProductos from "./GaleriaProductos";
import { productosPorCategoria } from "./productos";

export default function CartaCategoria({
  categoria,
}: {
  categoria: MenuCategoria;
}) {
  const productos = productosPorCategoria[categoria.slug];

  /* Inicial: el primer producto del catálogo — determinista, mismo valor
     en servidor y cliente, sin riesgo de hydration mismatch. */
  const [activoId, setActivoId] = useState(productos[0]?.id ?? null);

  /* Favoritos de sesión. Viven aquí (no en la tarjeta) para sobrevivir a
     los cambios de producto activo. Sin persistencia en esta fase. */
  const [favoritos, setFavoritos] = useState<ReadonlySet<string>>(new Set());
  const toggleFavorito = (id: string) =>
    setFavoritos((previos) => {
      const siguientes = new Set(previos);
      if (siguientes.has(id)) {
        siguientes.delete(id);
      } else {
        siguientes.add(id);
      }
      return siguientes;
    });

  const activo = productos.find((p) => p.id === activoId) ?? null;

  return (
    <main className="min-h-dvh w-full bg-elladito-dark-brown pb-20">
      <div className="mx-auto w-full max-w-330 px-6 pt-8 lg:px-14">
        <ChipsCategorias activa={categoria.slug} />
      </div>

      {/* Banner divisor: borde a borde, fuera del max-w del contenido. */}
      <div className="mt-6 w-full bg-elladito-ink py-4 lg:mt-8 lg:py-5">
        <h1 className="text-center font-serif text-2xl text-elladito-text-light lg:text-4xl">
          {categoria.titulo}
        </h1>
      </div>

      <div className="mx-auto w-full max-w-330 px-6 pt-10 lg:px-14 lg:pt-14">
        {activo ? (
          <GaleriaProductos
            productos={productos}
            activo={activo}
            onVer={setActivoId}
            favoritos={favoritos}
            onToggleFavorito={toggleFavorito}
          />
        ) : (
          /* Categoría sin productos cargados todavía. */
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <p className="font-sans text-sm font-semibold uppercase tracking-[0.2em] text-elladito-primary">
              Carta en preparación
            </p>
            <p className="max-w-md font-sans text-lg text-elladito-text-light/60">
              Estamos preparando esta carta. Muy pronto podrás ver aquí todas
              las opciones.
            </p>
            <Link href="/#menu" className="btn-elladito-primary mt-4">
              Volver al inicio
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Reemplazar `app/menu/[categoria]/page.tsx`**

Reemplazo completo del archivo. Se conservan `dynamicParams = false`, `generateStaticParams` y el `notFound()`; se añade `generateMetadata`. En Next 16 `params` es una `Promise` — se espera en ambas funciones.

```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CartaCategoria from "@/components/carta/CartaCategoria";
import { menus } from "@/components/home/menu/menus";

/* Solo existen las dos categorías de `menus.ts`. Con esto, cualquier otra
   URL devuelve 404 sin intentar renderizarse bajo demanda. */
export const dynamicParams = false;

export function generateStaticParams() {
  return menus.map((entrada) => ({ categoria: entrada.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria: slug } = await params;
  const categoria = menus.find((entrada) => entrada.slug === slug);
  return {
    title: categoria
      ? `${categoria.titulo} — El Ladito Ibarra`
      : "El Ladito Ibarra",
  };
}

export default async function PaginaCategoria({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria: slug } = await params;
  const categoria = menus.find((entrada) => entrada.slug === slug);

  /* Con `dynamicParams = false` esto no se alcanza en runtime, pero
     estrecha el tipo: `find` devuelve `MenuCategoria | undefined`. */
  if (!categoria) notFound();

  return <CartaCategoria categoria={categoria} />;
}
```

- [ ] **Step 4: Lint y build**

```bash
pnpm lint
pnpm build
```

Esperado: limpios, y la salida del build sigue listando:

```
● /menu/[categoria]
  ├ /menu/desayunos
  └ /menu/helados
```

- [ ] **Step 5: Commit**

```bash
git add components/carta/ChipsCategorias.tsx components/carta/CartaCategoria.tsx "app/menu/[categoria]/page.tsx"
git commit -m "feat(carta): vista completa de carta por categoria"
```

---

### Task 6: Verificación final (checklist del usuario)

**Files:** ninguno nuevo. Correcciones puntuales solo si el usuario reporta fallas.

**Interfaces:**
- Consumes: todo lo anterior.
- Produces: la vista lista, validada por el usuario.

- [ ] **Step 1: Build y lint finales**

```bash
pnpm lint
pnpm build
```

Esperado: sin errores ni warnings nuevos.

- [ ] **Step 2: Confirmar que no quedó nada sin commitear del feature**

```bash
git status --short
git ls-files public/menus
```

Esperado: `git ls-files public/menus` lista los 6 PNG; en `git status` no queda nada del feature sin commitear (los cambios ajenos preexistentes en `docs/` no se tocan).

- [ ] **Step 3: Entregar la checklist al usuario y ESPERAR su verificación**

**No automatizar navegador. No matar procesos.** Presentar al usuario esta checklist (es la del spec) para que la recorra en su navegador con su propio `pnpm dev`:

1. `/menu/helados`: fondo #1C0C04, chips arriba (helados a opacidad plena, desayunos atenuado), banner #080D11 con "Helados de Paila".
2. Vainilla activa por defecto al centro con copy, badge "$2.50", Agregar y corazón; laterales: vainilla "Seleccionado" (atenuada) a la izquierda, chocolate "Ver" a la derecha.
3. "Ver" en chocolate → crossfade del centro; la atenuación cambia de tarjeta.
4. "Agregar" muestra "✓ Agregado" ~1.2 s y vuelve. El corazón se rellena blanco y persiste al cambiar de producto y volver.
5. Desktop: al scrollear, el centro queda anclado con deriva suave; las laterales fluyen normal.
6. Móvil 375px: protagonista a ancho completo, carrusel horizontal con snap debajo, sin scroll horizontal de página.
7. `/menu/desayunos`: mismo shell con "Carta en preparación".
8. En `/menu/*` el Navbar se va con el scroll; en `/` sigue sticky.
9. Chips navegan entre categorías en ambos sentidos.
10. Con "reducir movimiento": sin parallax ni traslaciones, solo fades.
11. Tab recorre chips → tarjetas → Agregar → favorito con anillos naranjas visibles.

- [ ] **Step 4: Corregir lo que el usuario reporte y re-verificar**

Cada corrección: editar → `pnpm lint` + `pnpm build` → pedir al usuario que re-verifique el punto afectado.

- [ ] **Step 5: Commit de cierre (solo si hubo correcciones)**

```bash
git add -A -- components/carta app/menu app/globals.css components/layout/Navbar.tsx
git commit -m "fix(carta): correcciones de la verificacion final"
```
