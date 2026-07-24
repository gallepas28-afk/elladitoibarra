# Sección "Menús Divididos con Eje 3D" — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el placeholder de `#menu` por un split-screen de dos categorías (Desayunos / Helados) unidas por una paila 3D central, con revelado de copy y CTA al hover.

**Architecture:** Espejo de la estructura del Hero. `menus.ts` es la fuente única de verdad de las dos categorías y alimenta tanto las tarjetas como `generateStaticParams` de las rutas. `MenuCard.tsx` encapsula una tarjeta y toda su coreografía. `PailaModelViewer.tsx` aísla la escena 3D para poder cargarla con `dynamic(..., { ssr: false })`. `Menu.tsx` compone.

**Tech Stack:** Next.js 16.2.11 (App Router) · React 19.2 · Tailwind v4 · Framer Motion 12 · @react-three/fiber 9 + drei 10 · pnpm

**Spec:** [`docs/superpowers/specs/2026-07-23-menus-divididos-eje-3d-design.md`](../specs/2026-07-23-menus-divididos-eje-3d-design.md)

## Global Constraints

- **No hay runner de tests en el repo.** La verificación de cada tarea es `pnpm lint` + `pnpm build` + una checklist manual en navegador. No añadir Vitest, Jest ni Playwright.
- **No añadir dependencias.** Todo lo necesario ya está en `package.json`.
- **Los commits de este repo NO llevan trailer `Co-Authored-By`.** Rompió un deploy en Vercel.
- **Next 16: `params` es una `Promise`** y hay que hacer `await params`. Verificado en `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md`.
- **Tokens de marca obligatorios**, nunca hex sueltos: `bg-elladito-secondary` (#EDD9B3) para el fondo, `text-elladito-text-main` (#211E1B) para el h2, `bg-elladito-text-main/70` para la banda, `bg-elladito-primary` (#F29201) para el CTA, `text-elladito-text-light` (#FEFEFE) para el texto sobre foto.
- **Tipografías:** `font-serif` = Prata (títulos), `font-sans` = Archivo (cuerpo, CTA).
- **Copy exacto, con tildes y signos:**
  - h2: `¡Algo rico, que debes probar!`
  - Izquierda: `Desayunos de Casa` / `Deliciosos desayunos como hechos en casa.`
  - Derecha: `Helados de Paila` / `Helados artesanales hechos con fruta 100% naturales, sin químicos.`
  - CTA: `Ver Menú`
- **Breakpoint de corte:** `lg` (1024px). Por debajo, tarjetas apiladas y siempre expandidas.
- **`useReducedMotion` respetado** en todas las animaciones: con movimiento reducido nada se traslada, solo aparece.
- Los comandos de shell de este plan están escritos para **la herramienta Bash (Git Bash)**, no para PowerShell.

---

### Task 1: Optimizar `paila_menus.glb`

El archivo pesa **13.9 MB** tal como salió de Meshy. Para comparar, los 7 modelos del Hero suman 7.5 MB *después* de optimizar. Proceso completo en [`docs/OPTIMIZACION-MODELOS-3D.md`](../../OPTIMIZACION-MODELOS-3D.md).

**Files:**
- Modify: `public/home/menus/paila_menus.glb` (reemplazado por su versión optimizada)
- Temporal: `public/home/menus/_opt/`, `public/home/menus/_orig/` (ambos se eliminan al final de la tarea)

**Interfaces:**
- Consumes: nada.
- Produces: `/home/menus/paila_menus.glb` — misma ruta y mismo nombre, para que ningún archivo `.tsx` tenga que cambiar. Lo consume `PailaModelViewer.tsx` en la Task 4.

- [ ] **Step 1: Respaldar el original fuera de `public/`**

El original **no puede quedar dentro de `public/`**: Next lo serviría y Git lo subiría al repo para siempre.

```bash
mkdir -p ~/backups-elladito-3d
cp "public/home/menus/paila_menus.glb" ~/backups-elladito-3d/paila_menus.original.glb
ls -la ~/backups-elladito-3d/
```

Esperado: `paila_menus.original.glb` de ~13.9 MB (13898356 bytes).

- [ ] **Step 2: Inspeccionar el modelo original**

```bash
cd public/home/menus
npx --yes @gltf-transform/cli@latest inspect paila_menus.glb
```

Mirar dos bloques de la salida:
- **MESHES** → si `renderVertexCount` está en cientos de miles, Draco es la mitad de la ganancia.
- **TEXTURES** → si hay texturas de 2048×2048 o más, `--texture-size 1024` es la otra mitad.

Anotar los valores: hacen falta para el reporte del Step 6.

- [ ] **Step 3: Optimizar a una carpeta aparte**

Salida a `_opt/` para poder comparar antes de reemplazar; el original queda intacto. El encoding Draco tarda; es normal que corra un par de minutos.

```bash
cd public/home/menus
mkdir -p _opt
npx --yes @gltf-transform/cli@latest optimize paila_menus.glb _opt/paila_menus.glb \
  --compress draco \
  --texture-compress webp \
  --texture-size 1024
```

- [ ] **Step 4: Verificar que las dos compresiones se aplicaron**

```bash
cd public/home/menus
npx --yes @gltf-transform/cli@latest inspect _opt/paila_menus.glb | grep -iE "draco|webp|extensionsUsed"
```

Esperado: aparecen **ambas** extensiones.

```
extensionsUsed  │ EXT_texture_webp, KHR_draco_mesh_compression
```

Si falta una de las dos, la mitad del problema quedó sin resolver: revisar los flags del Step 3 y repetir.

- [ ] **Step 5: Comparar pesos**

```bash
cd public/home/menus
ls -la paila_menus.glb _opt/paila_menus.glb
```

- [ ] **Step 6: Reportar el peso final al usuario**

**Objetivo: ≤1.5 MB. No es bloqueante.** Reportar el peso final y el porcentaje de reducción.

Si supera 1.5 MB, **preguntar al usuario si seguir igual o replantear el asset** antes de continuar con la Task 2. No detenerse por cuenta propia, y no continuar sin respuesta.

- [ ] **Step 7: Reemplazar manteniendo el nombre**

```bash
cd public/home/menus
mkdir -p _orig
mv paila_menus.glb _orig/paila_menus.glb
mv _opt/paila_menus.glb paila_menus.glb
rmdir _opt
ls -la
```

Esperado: `paila_menus.glb` con el peso optimizado, y una carpeta `_orig/`.

- [ ] **Step 8: Eliminar `_orig/` de `public/`**

El respaldo ya está fuera del proyecto desde el Step 1, así que esta copia sobra y no debe llegar al repo.

```bash
rm -rf public/home/menus/_orig
ls -la public/home/menus
```

Esperado: solo `menu_desayunos.png`, `menu_helados.png` y `paila_menus.glb`.

- [ ] **Step 9: Commit**

```bash
git add public/home/menus/paila_menus.glb
git commit -m "perf: optimiza paila_menus.glb con draco + webp"
```

---

### Task 2: Cimientos — datos y detección de desktop

Dos módulos pequeños de los que dependen todos los demás.

**Files:**
- Create: `components/home/menu/menus.ts`
- Create: `components/home/menu/useEsDesktop.ts`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `type SlugCategoria = "desayunos" | "helados"`
  - `type MenuCategoria = { slug: SlugCategoria; titulo: string; descripcion: string; imagen: string; alt: string; desde: "izquierda" | "derecha" }`
  - `const menus: MenuCategoria[]` — exactamente 2 entradas, en orden: `desayunos`, `helados`.
  - `function useEsDesktop(): boolean`
  - Lo consumen: `MenuCard.tsx` (Task 3), `Menu.tsx` (Task 3) y `app/menu/[categoria]/page.tsx` (Task 5).

> **Nota:** `useEsDesktop.ts` es un archivo que el spec no listaba. Se añade porque el estado expandido lo decide React (`layout` + `AnimatePresence`), y CSS no puede dictarlo. Vive junto a su único consumidor.

- [ ] **Step 1: Crear `components/home/menu/menus.ts`**

```ts
export type SlugCategoria = "desayunos" | "helados";

export type MenuCategoria = {
  slug: SlugCategoria;
  /** Nombre de la categoría — Prata, sobre la foto. */
  titulo: string;
  /** Propuesta de valor — Archivo, revelada al expandir. */
  descripcion: string;
  imagen: string;
  alt: string;
  /** Lado desde el que la tarjeta entra en el reveal por scroll. */
  desde: "izquierda" | "derecha";
};

/* Fuente única de verdad de la sección: alimenta las tarjetas y también
   `generateStaticParams` de /menu/[categoria], para que el slug y el copy no
   vivan duplicados en dos archivos. */
export const menus: MenuCategoria[] = [
  {
    slug: "desayunos",
    titulo: "Desayunos de Casa",
    descripcion: "Deliciosos desayunos como hechos en casa.",
    imagen: "/home/menus/menu_desayunos.png",
    alt: "Desayuno servido en vajilla de barro: pan, huevos, salchichas y salsas",
    desde: "izquierda",
  },
  {
    slug: "helados",
    titulo: "Helados de Paila",
    descripcion:
      "Helados artesanales hechos con fruta 100% naturales, sin químicos.",
    imagen: "/home/menus/menu_helados.png",
    alt: "Bandejas de helado artesanal de paila en vitrina, con cuchara de madera",
    desde: "derecha",
  },
];
```

- [ ] **Step 2: Crear `components/home/menu/useEsDesktop.ts`**

```ts
"use client";

import { useEffect, useLayoutEffect, useState } from "react";

/** Breakpoint `lg` de Tailwind — el mismo en el que la sección pasa a dos columnas. */
const CONSULTA = "(min-width: 1024px)";

/* `useLayoutEffect` avisa por consola en el render del servidor, donde no
   tiene sentido. Este alias usa el inerte allí y el real en el navegador. */
const useEfectoDeLayout =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/* Arranca en `true` a propósito. El servidor no conoce el ancho de pantalla, y
   suponer "desktop" hace que el HTML inicial sea el estado COLAPSADO.
   Si arrancara en `false`, en escritorio la tarjeta se hidrataría expandida y
   luego se colapsaría sola: como la descripción sale por `AnimatePresence`,
   ese colapso se animaría y habría un parpadeo en cada carga.
   En móvil el efecto corrige antes del primer pintado, así que tampoco se ve
   la transición inversa. */
export function useEsDesktop() {
  const [esDesktop, setEsDesktop] = useState(true);

  useEfectoDeLayout(() => {
    const consulta = window.matchMedia(CONSULTA);
    const sincronizar = () => setEsDesktop(consulta.matches);

    sincronizar();
    consulta.addEventListener("change", sincronizar);
    return () => consulta.removeEventListener("change", sincronizar);
  }, []);

  return esDesktop;
}
```

- [ ] **Step 3: Verificar tipos y lint**

```bash
pnpm lint
npx tsc --noEmit
```

Esperado: ambos terminan sin errores. `tsc --noEmit` no imprime nada al pasar.

- [ ] **Step 4: Commit**

```bash
git add components/home/menu/menus.ts components/home/menu/useEsDesktop.ts
git commit -m "feat(menu): datos de categorias y hook de breakpoint"
```

---

### Task 3: Split-screen con hover — `MenuCard.tsx` y `Menu.tsx`

Entregable visible: la sección completa funcionando **sin la paila**. Al terminar esta tarea el hover, el CTA, el reveal por scroll y el layout móvil ya deben estar correctos.

**Files:**
- Create: `components/home/menu/MenuCard.tsx`
- Modify: `components/home/menu/Menu.tsx` (reemplazo completo del placeholder de 18 líneas)

**Interfaces:**
- Consumes: `menus`, `MenuCategoria` y `useEsDesktop` de la Task 2.
- Produces:
  - `export default function MenuCard({ categoria }: { categoria: MenuCategoria })`
  - `export default function Menu()` — la Task 4 le añadirá el montaje de la paila.

> **Nota:** el spec asignaba el reveal por scroll a `Menu.tsx`. Aquí vive en `MenuCard.tsx`, porque la dirección de entrada sale de `categoria.desde`, que es dato de la tarjeta. El comportamiento visible es el mismo. `Menu.tsx` conserva el reveal de la paila (Task 4).

- [ ] **Step 1: Crear `components/home/menu/MenuCard.tsx`**

Tres decisiones dentro de este archivo que no deben cambiarse sin motivo:

1. El pill "Ver Menú" es un `<span>`, **no un `<a>`**: un ancla dentro de otra es HTML inválido y rompe la navegación por teclado. Toda la tarjeta es el enlace.
2. El ascenso de la banda usa el prop `layout`, no un `translateY` con un número fijo. Un número fijo se desincroniza si cambia la altura de la tarjeta o el largo del copy.
3. La descripción solo anima `opacity`. El cambio de altura lo absorbe el `layout` del padre con el spring — animar `height` además provocaría dos animaciones compitiendo por la misma transición.

```tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { MenuCategoria } from "./menus";
import { useEsDesktop } from "./useEsDesktop";

/* Bajo stiffness y alto damping: el bloque flota hacia arriba sin rebote. */
const RESORTE = { type: "spring" as const, stiffness: 120, damping: 22 };

export default function MenuCard({ categoria }: { categoria: MenuCategoria }) {
  const [activa, setActiva] = useState(false);
  const esDesktop = useEsDesktop();
  const reducir = useReducedMotion();

  /* Sin hover táctil, la tarjeta vive siempre expandida: el copy y el CTA
     tienen que estar a la vista sin que el usuario adivine un gesto. */
  const expandida = esDesktop ? activa : true;

  /* Con movimiento reducido nada se traslada, solo aparece. */
  const entradaX = reducir ? 0 : categoria.desde === "izquierda" ? -80 : 80;

  return (
    <motion.div
      initial={{ opacity: 0, x: entradaX }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <Link
        href={`/menu/${categoria.slug}`}
        aria-label={`Ver menú de ${categoria.titulo}`}
        onMouseEnter={() => setActiva(true)}
        onMouseLeave={() => setActiva(false)}
        onFocus={() => setActiva(true)}
        onBlur={() => setActiva(false)}
        className="relative block h-[68vh] max-h-130 w-full overflow-hidden rounded-elladito-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-elladito-primary lg:h-[72vh] lg:max-h-170 lg:min-h-120"
      >
        {/* Altura fija + object-cover: las dos fotos tienen ratios distintos
            (945×1296 y 922×1144), así que por ratio nativo quedarían
            desalineadas. Sin `priority`: la sección está bajo el pliegue. */}
        <Image
          src={categoria.imagen}
          alt={categoria.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />

        {/* La columna cambia de justificación; `layout` mide las dos posiciones
            de la banda y anima la diferencia. Ningún número mágico. */}
        <div
          className={`absolute inset-0 flex flex-col ${
            expandida ? "justify-start pt-[8%]" : "justify-center"
          }`}
        >
          <motion.div
            layout
            transition={reducir ? { duration: 0 } : RESORTE}
            className="bg-elladito-text-main/70 px-6 py-5 backdrop-blur-sm"
          >
            <motion.h3
              layout="position"
              className="font-serif text-2xl text-elladito-text-light lg:text-4xl"
            >
              {categoria.titulo}
            </motion.h3>

            <AnimatePresence initial={false}>
              {expandida && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducir ? 0.15 : 0.25, ease: "easeOut" }}
                  className="pt-3 font-sans text-base font-normal text-elladito-text-light lg:text-lg"
                >
                  {categoria.descripcion}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* CTA en el tercio inferior, equilibrando el peso de la banda.
            `aria-hidden`: el nombre accesible ya lo da el aria-label del Link. */}
        <div className="absolute inset-x-0 bottom-[10%] flex justify-center px-6">
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              opacity: expandida ? 1 : 0,
              y: expandida || reducir ? 0 : 12,
            }}
            transition={{
              duration: reducir ? 0.15 : 0.3,
              ease: "easeOut",
              /* Stagger: el botón entra después de la descripción. */
              delay: expandida && !reducir ? 0.12 : 0,
            }}
            className="btn-elladito-primary"
          >
            Ver Menú
          </motion.span>
        </div>
      </Link>
    </motion.div>
  );
}
```

- [ ] **Step 2: Reemplazar `components/home/menu/Menu.tsx`**

Borrar el contenido actual (el placeholder con el eyebrow naranja "Menú" y "contenido por definir") y escribir:

```tsx
"use client";

import MenuCard from "./MenuCard";
import { menus } from "./menus";

export default function Menu() {
  return (
    /* `overflow-x-clip` es obligatorio: sin él, el desplazamiento lateral del
       reveal de las tarjetas genera scroll horizontal en toda la página. */
    <section
      id="menu"
      className="w-full overflow-x-clip bg-elladito-secondary px-6 py-20 lg:px-14 lg:py-28"
    >
      <div className="mx-auto w-full max-w-330">
        <h2 className="mb-12 text-center font-serif text-3xl text-elladito-text-main md:text-5xl lg:mb-16">
          ¡Algo rico, que debes probar!
        </h2>

        {/* El gap es el canal vertical que deja ver el crema del fondo. */}
        <div className="relative grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-16">
          {menus.map((categoria) => (
            <MenuCard key={categoria.slug} categoria={categoria} />
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Lint y build**

```bash
pnpm lint
pnpm build
```

Esperado: ambos pasan. `pnpm build` no debe introducir warnings nuevos.

- [ ] **Step 4: Checklist manual en navegador**

```bash
pnpm dev
```

Abrir `http://localhost:3000/#menu` y comprobar **todos** estos puntos:

1. Fondo crema (#EDD9B3) y h2 "¡Algo rico, que debes probar!" en Prata, centrado.
2. Dos fotos lado a lado en desktop, con un canal crema visible entre ellas.
3. Ambas tarjetas tienen **exactamente la misma altura**.
4. En reposo: solo la banda oscura con el título, centrada verticalmente.
5. Al pasar el mouse: la banda sube con un movimiento suave **sin rebote**, aparece la descripción en Archivo dentro de la banda, y el pill naranja "Ver Menú" entra **después** de la descripción.
6. Al sacar el mouse, todo vuelve al estado de reposo.
7. Al recargar y hacer scroll hasta la sección: la foto izquierda entra desde la izquierda y la derecha desde la derecha.
8. **Sin scroll horizontal en la página** a 375px, 768px y 1440px (DevTools → responsive).
9. A 375px: tarjetas apiladas, ambas **ya expandidas** sin tocar nada, con su CTA visible.
10. Con Tab: el foco llega a cada tarjeta, la tarjeta se expande al recibirlo, y se ve un anillo naranja de foco.
11. En DevTools → Rendering → "Emulate prefers-reduced-motion: reduce": ni el reveal ni el hover trasladan nada; todo resuelve en fades.
12. **Al recargar en escritorio, las tarjetas NO parpadean expandidas** ni se cierran solas. Deben verse colapsadas desde el primer frame. (Es lo que resuelve el `useState(true)` de `useEsDesktop`.)
13. Al recargar a 375px, las tarjetas aparecen ya expandidas, sin animación de apertura.

Los enlaces todavía dan 404 — es esperado, las rutas se crean en la Task 5.

- [ ] **Step 5: Commit**

```bash
git add components/home/menu/MenuCard.tsx components/home/menu/Menu.tsx
git commit -m "feat(menu): split-screen de categorias con revelado en hover"
```

---

### Task 4: El eje 3D — `PailaModelViewer.tsx`

**Files:**
- Create: `components/home/menu/PailaModelViewer.tsx`
- Modify: `components/home/menu/Menu.tsx`

**Interfaces:**
- Consumes: `/home/menus/paila_menus.glb` optimizado (Task 1); el grid `relative` de `Menu.tsx` (Task 3).
- Produces: `export default function PailaModelViewer()` — sin props. Se importa **solo** con `dynamic(..., { ssr: false })`.

- [ ] **Step 1: Crear `components/home/menu/PailaModelViewer.tsx`**

Diferencias deliberadas con `HeroModelViewer.tsx`, y por qué:

| | Hero | Aquí |
|---|---|---|
| `OrbitControls` | Sí | **No.** Flota sobre el canal entre dos zonas clicables; si capturara el puntero, cruzar de una tarjeta a otra cancelaría el hover. |
| Rotación | `autoRotate` de OrbitControls | `useFrame`, porque sin OrbitControls no hay `autoRotate`. |
| `ContactShadows` | Sí | **No.** No hay suelo: la paila flota sobre un hueco y una sombra de contacto se leería como error. |

```tsx
"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Center, Environment, Float, Preload, useGLTF } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import { Box3, Group, Vector3 } from "three";

const MODELO = "/home/menus/paila_menus.glb";
/** Radianes por segundo. */
const VELOCIDAD_ROTACION = 0.35;

function Paila() {
  const grupo = useRef<Group>(null);
  const { scene } = useGLTF(MODELO);

  /* Los .glb vienen en escalas arbitrarias: se normaliza a un tamaño uniforme
     igual que en el Hero. */
  const escala = useMemo(() => {
    const tamano = new Box3().setFromObject(scene).getSize(new Vector3());
    return 2.3 / (Math.max(tamano.x, tamano.y, tamano.z) || 1);
  }, [scene]);

  useFrame((_, delta) => {
    if (grupo.current) grupo.current.rotation.y += VELOCIDAD_ROTACION * delta;
  });

  /* El grupo que rota va POR FUERA de <Center>: así <Center> mide y centra el
     modelo quieto una sola vez, y la rotación ocurre alrededor de ese centro
     ya calculado. Al revés, el modelo bambolearía al girar. */
  return (
    <group ref={grupo}>
      <Center>
        <primitive object={scene} scale={escala} />
      </Center>
    </group>
  );
}

export default function PailaModelViewer() {
  return (
    <Canvas
      camera={{ position: [0, 0.3, 4.4], fov: 35 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      {/* Mismo esquema de luces que el Hero: key cálida + fill suave. */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} color="#ffe3c0" />
      <directionalLight position={[-4, 2, -2]} intensity={0.4} />
      <Suspense fallback={null}>
        <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.2}>
          <Paila />
        </Float>
        {/* Mismo preset que el Hero: para entonces el HDR ya está cacheado. */}
        <Environment preset="studio" />
        <Preload all />
      </Suspense>
    </Canvas>
  );
}
```

- [ ] **Step 2: Montar la paila en `Menu.tsx`**

Reemplazar el archivo completo por esta versión, que añade el `IntersectionObserver`, el import dinámico y el posicionamiento sobre el canal:

```tsx
"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import MenuCard from "./MenuCard";
import { menus } from "./menus";

const PailaModelViewer = dynamic(() => import("./PailaModelViewer"), {
  ssr: false,
});

/* El canvas WebGL no se monta hasta que la sección se asoma: es un elemento
   decorativo y no debe costar GPU ni ancho de banda a quien nunca scrollea
   hasta aquí. `rootMargin` le da margen para estar listo al llegar. */
function useAsomada() {
  const ref = useRef<HTMLElement>(null);
  const [asomada, setAsomada] = useState(false);

  useEffect(() => {
    const nodo = ref.current;
    if (!nodo) return;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        setAsomada(true);
        observador.disconnect();
      },
      { rootMargin: "200px" },
    );

    observador.observe(nodo);
    return () => observador.disconnect();
  }, []);

  return { ref, asomada };
}

export default function Menu() {
  const { ref, asomada } = useAsomada();
  const reducir = useReducedMotion();

  return (
    /* `overflow-x-clip` es obligatorio: sin él, el desplazamiento lateral del
       reveal de las tarjetas genera scroll horizontal en toda la página. */
    <section
      id="menu"
      ref={ref}
      className="w-full overflow-x-clip bg-elladito-secondary px-6 py-20 lg:px-14 lg:py-28"
    >
      <div className="mx-auto w-full max-w-330">
        <h2 className="mb-12 text-center font-serif text-3xl text-elladito-text-main md:text-5xl lg:mb-16">
          ¡Algo rico, que debes probar!
        </h2>

        {/* El gap es el canal vertical que deja ver el crema del fondo. */}
        <div className="relative grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-16">
          {menus.map((categoria) => (
            <MenuCard key={categoria.slug} categoria={categoria} />
          ))}

          {/* La paila desborda sobre ambas fotos: eso es lo que la hace leer
              como puente y no como separador. El centro del grid coincide con
              el canal en desktop y con el hueco entre tarjetas en móvil, así
              que el mismo posicionamiento sirve para los dos layouts.
              El translate de centrado vive en este div y la animación en el de
              adentro, para que no compitan por la misma propiedad. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-35 w-35 -translate-x-1/2 -translate-y-1/2 lg:h-[clamp(150px,17vw,250px)] lg:w-[clamp(150px,17vw,250px)]"
          >
            <motion.div
              initial={{ opacity: 0, scale: reducir ? 1 : 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              /* Delay: el "encuentro" de las fotos se lee antes que el eje. */
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.25 }}
              className="h-full w-full"
            >
              {asomada && <PailaModelViewer />}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Lint y build**

```bash
pnpm lint
pnpm build
```

Esperado: ambos pasan sin errores.

- [ ] **Step 4: Checklist manual en navegador**

```bash
pnpm dev
```

1. La paila aparece centrada sobre el canal, **desbordando sobre ambas fotos**.
2. Rota sola de forma continua y flota suavemente.
3. **Pasar el mouse por encima de la paila y moverlo hacia una tarjeta: la tarjeta se expande igual.** La paila no roba el puntero.
4. En DevTools → Network, filtrar por `.glb`: la petición de `paila_menus.glb` **no existe** al cargar la página; solo aparece al scrollear cerca de la sección.
5. La consola no muestra errores de WebGL ni de carga del modelo.
6. En DevTools → Network aparece `draco_decoder.wasm` (confirma que la compresión Draco se está decodificando).
7. A 375px: la paila se ve centrada entre las dos tarjetas apiladas.
8. Con "Emulate prefers-reduced-motion: reduce": la paila aparece con fade, sin escalar.

- [ ] **Step 5: Commit**

```bash
git add components/home/menu/PailaModelViewer.tsx components/home/menu/Menu.tsx
git commit -m "feat(menu): eje 3D central con montaje diferido"
```

---

### Task 5: Rutas mockup `/menu/[categoria]`

Solo el andamiaje para que los CTAs no den 404. El contenido real de las cartas es un proyecto aparte y **no entra aquí**.

**Files:**
- Create: `app/menu/[categoria]/page.tsx`

**Interfaces:**
- Consumes: `menus` de la Task 2 (vía el alias `@/components/home/menu/menus`).
- Produces: las rutas `/menu/desayunos` y `/menu/helados`, a las que ya apuntan los `Link` de `MenuCard.tsx`.

El `Navbar` lo hereda de `app/layout.tsx`, que lo renderiza sobre `{children}`. No hay que añadirlo.

- [ ] **Step 1: Crear `app/menu/[categoria]/page.tsx`**

```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { menus } from "@/components/home/menu/menus";

/* Solo existen las dos categorías de `menus.ts`. Con esto, cualquier otra URL
   devuelve 404 sin intentar renderizarse bajo demanda. */
export const dynamicParams = false;

export function generateStaticParams() {
  return menus.map((entrada) => ({ categoria: entrada.slug }));
}

export default async function PaginaCategoria({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  /* En Next 16 `params` es una Promise y hay que esperarla. */
  const { categoria: slug } = await params;
  const categoria = menus.find((entrada) => entrada.slug === slug);

  /* Con `dynamicParams = false` esto no se alcanza en runtime, pero estrecha
     el tipo: `find` devuelve `MenuCategoria | undefined`. */
  if (!categoria) notFound();

  return (
    <main className="flex min-h-[calc(100dvh-6rem)] w-full flex-col items-center justify-center gap-6 bg-elladito-secondary px-6 py-24 text-center">
      <h1 className="max-w-2xl font-serif text-4xl text-elladito-text-main md:text-6xl">
        {categoria.titulo}
      </h1>
      <p className="max-w-xl font-sans text-lg text-elladito-text-muted">
        {categoria.descripcion}
      </p>
      <p className="font-sans text-sm font-semibold uppercase tracking-[0.2em] text-elladito-primary">
        Carta en preparación
      </p>
      <Link href="/#menu" className="btn-elladito-dark mt-4">
        Volver al inicio
      </Link>
    </main>
  );
}
```

- [ ] **Step 2: Lint y build**

```bash
pnpm lint
pnpm build
```

Esperado: la salida de `pnpm build` lista **ambas** rutas prerenderizadas como estáticas:

```
○  /menu/desayunos
○  /menu/helados
```

- [ ] **Step 3: Checklist manual en navegador**

```bash
pnpm dev
```

1. En `/#menu`, hacer clic en la tarjeta izquierda → llega a `/menu/desayunos` con el título "Desayunos de Casa".
2. Hacer clic en la tarjeta derecha → llega a `/menu/helados` con el título "Helados de Paila".
3. El Navbar se ve en ambas páginas.
4. "Volver al inicio" regresa a la home y baja a la sección de menús.
5. Visitar `http://localhost:3000/menu/otra-cosa` → página 404.

- [ ] **Step 4: Commit**

```bash
git add app/menu/[categoria]/page.tsx
git commit -m "feat(menu): rutas mockup de categoria"
```

---

### Task 6: Verificación final

Una pasada completa sobre la lista de verificación del spec, ya con todo integrado.

**Files:** ninguno nuevo. Correcciones puntuales si algo falla.

**Interfaces:**
- Consumes: todo lo anterior.
- Produces: la sección lista para desplegar.

- [ ] **Step 1: Confirmar que no quedaron archivos temporales**

```bash
ls -la public/home/menus
git status --short
```

Esperado: en `public/home/menus` solo `menu_desayunos.png`, `menu_helados.png` y `paila_menus.glb`. Sin `_opt/` ni `_orig/`. `git status` no debe mostrar binarios sin commitear.

- [ ] **Step 2: Reportar el peso final del modelo**

```bash
ls -la public/home/menus/paila_menus.glb
```

Reportar el peso al usuario. Si supera 1.5 MB, consultar antes de dar la sección por terminada.

- [ ] **Step 3: Build limpio**

```bash
pnpm lint
pnpm build
```

Esperado: sin errores y sin warnings nuevos respecto al build previo a esta rama de trabajo.

- [ ] **Step 4: Checklist completa del spec**

```bash
pnpm dev
```

Recorrer los 7 puntos de la sección "Verificación" del spec:

1. `pnpm build` pasa sin errores ni warnings nuevos. *(Step 3)*
2. Peso final de `paila_menus.glb` reportado. *(Step 2)*
3. Sin scroll horizontal a 375px, 768px y 1440px.
4. Tab llega a ambas tarjetas, el estado expandido aparece con el foco, y Enter navega a la ruta correcta.
5. `/menu/desayunos` y `/menu/helados` responden 200; `/menu/otra-cosa` da 404.
6. Con "reducir movimiento" activado, nada se traslada.
7. En móvil las dos tarjetas se ven expandidas sin necesidad de interacción.

Además, comprobar que no se rompió nada de lo que ya existía:

8. El Hero sigue funcionando: su carrusel avanza y sus modelos 3D se pueden arrastrar.
9. El enlace "Menú" del Navbar baja correctamente a la sección.

- [ ] **Step 5: Commit de cierre (solo si hubo correcciones)**

Si algún punto de la checklist obligó a corregir código:

```bash
git add -A
git commit -m "fix(menu): correcciones de la verificacion final"
```

Si no hubo correcciones, no hay nada que commitear y la tarea termina aquí.
