# 🎨 Brief UX/UI — Hero Section

> **Estado del documento:** refleja la implementación real a **2026-07-23**.
> Describe la marca, el sistema de diseño, el comportamiento y la estructura
> responsive del Hero. Sirve como referencia para mantenerlo o extender el
> mismo lenguaje visual al resto de secciones.

---

## 1. La marca y la tesis del Hero

**El Ladito de Ibarra** es una heladería-cafetería de **helado de paila**, el
postre tradicional de Ibarra (Ecuador), elaborado en paila de bronce con fruta
fresca. El relato central es la **herencia**: *"desde 1896"*.

**La tesis del Hero:** el producto es el argumento. En lugar de abrir con una
foto estática, el protagonista es un **modelo 3D real del helado, rotando
lentamente sobre un círculo naranja de marca**, que el visitante puede tomar y
girar con el dedo o el cursor. Es el elemento por el que se recuerda la página:
convierte "vender helado" en "mostrar el helado como una pieza de vitrina".

---

## 2. Paleta

Los cuatro colores de marca definidos por el cliente, más tres derivados
necesarios para el sistema. Todos viven **una sola vez** en `@theme` de
[`app/globals.css`](../app/globals.css) y generan las utilidades
`bg-elladito-*`, `text-elladito-*`, `border-elladito-*`.

| Token | Hex | Rol |
|---|---|---|
| `--color-elladito-main` | `#FEFEFE` | Fondo principal de la página |
| `--color-elladito-primary` | `#F29201` | **Naranja de marca.** Círculo del protagonista, eyebrow, CTA principal, hover de navegación |
| `--color-elladito-secondary` | `#EDD9B3` | Crema. Fondo alternado de los tiles del carrusel |
| `--color-elladito-text-main` | `#211E1B` | **Negro cálido.** Texto principal, CTA oscuro, panel del menú móvil |
| `--color-elladito-surface` | `#FBF4E7` | *Derivado.* Fondo sutil de secciones secundarias |
| `--color-elladito-text-muted` | `#6B655E` | *Derivado.* Texto secundario |
| `--color-elladito-text-light` | `#FEFEFE` | Texto sobre superficies de color |

**Regla:** nunca escribir hex sueltos en componentes. Usar las utilidades o
`var(--color-elladito-*)`.

### Radios y sombras

```
--radius-elladito-sm/md/lg : 8px / 16px / 24px
--shadow-elladito-sm       : 0 2px 10px  rgba(0,0,0,.08)
--shadow-elladito-md       : 0 8px 24px  rgba(0,0,0,.12)
--shadow-elladito-lg       : 0 30px 60px rgba(0,0,0,.14)
```

> ⚠️ `shadow-elladito-lg` se aplica al círculo del protagonista teñida de
> naranja (`shadow-elladito-primary/30`). Su alcance es de ~90px hacia abajo:
> por eso el bloque del modelo lleva `pb-8` en móvil, para que el resplandor no
> colisione visualmente con el carrusel.

---

## 3. Tipografía

Dos familias de Google Fonts, cargadas con `next/font` en
[`app/fonts/fonts.ts`](../app/fonts/fonts.ts) y aplicadas al `<body>`.

| Familia | Variable CSS | Utilidad | Uso |
|---|---|---|---|
| **Prata** (serif, 400) | `--font-elladito-serif` | `font-serif` | H1, títulos de sección, links del menú móvil |
| **Archivo** (sans, 400–700) | `--font-elladito-sans` | `font-sans` | Navegación, eyebrow, cuerpo, CTAs |

**El contraste es intencional:** Prata aporta la herencia y el peso histórico
("1896"); Archivo mantiene la interfaz clara y contemporánea. La serif se usa
**con restricción** — solo en titulares y en el menú móvil, nunca en UI.

### Escala en el Hero

| Elemento | Móvil | Escritorio (`lg`) |
|---|---|---|
| Eyebrow | `11px` / 600 / `tracking-[0.2em]` / uppercase | `12px` / `tracking-[0.32em]` |
| H1 | `clamp(1.75rem, 7vw, 2rem)` | `clamp(2rem, 4.8vh + 0.5rem, 3.375rem)` |
| CTA | `15px` / 600 | igual |
| Nav | — (oculta) | `14px` / 500–600 |

El H1 escala con **`vh`** en escritorio (no `vw`): así el titular se ajusta a la
altura disponible y el Hero sigue cabiendo en una pantalla sin scroll.

**Detalle de copy:** en el H1, *"Helado de Paila"* va en naranja. Es el único
resalte de color del titular y nombra exactamente el producto.

---

## 4. Comportamiento

### 4.1 Carrusel de productos

- **7 productos**, definidos en [`products.ts`](../components/home/hero/products.ts).
- Cada uno protagoniza durante **10 segundos** (`DISPLAY_MS`).
- Arranca siempre en `products[0]`.
- Transición: **crossfade de 300ms** (`FADE_MS`). El estado `displayed` va
  detrás de `active` durante el fade-out, así el swap del modelo ocurre con la
  capa invisible.
- La franja **se auto-desplaza** para mantener el tile activo centrado
  (`scrollTo` horizontal suave, sin afectar el scroll vertical de la página).
- El tile activo se muestra limpio; **los inactivos llevan un velo oscuro al
  45%** (`bg-elladito-text-main` + `transition-opacity`). Mantiene visible el
  resto del surtido como gancho, sin competir con el protagonista.
- Cada tile es un **botón**: al hacer clic activa ese producto
  (con `aria-pressed`).

### 4.2 Modelo 3D

Implementado en
[`HeroModelViewer.tsx`](../components/home/hero/HeroModelViewer.tsx) con
`@react-three/fiber` + `@react-three/drei`.

- **Un solo `<Canvas>`, estable**: se monta una vez y nunca se desmonta entre
  cambios del carrusel — solo se intercambia el modelo interno.
- Se carga con `dynamic(..., { ssr: false })`, así no bloquea el render inicial.
- **Rotación automática** sobre el eje Y (`autoRotateSpeed 3.0`).
- **Sin zoom ni pan**; la vista queda bloqueada en horizontal
  (`minPolarAngle = maxPolarAngle = π/2`), con *damping* activo.
- Escala normalizada por *bounding box* — cualquier `.glb` encaja sin ajustes.
- `Float` muy sutil (`rotationIntensity 0.06`) para que la pieza "respire".

**Iluminación (look de vitrina premium):**

| Luz | Ajuste |
|---|---|
| Ambient | `0.45` |
| Key direccional cálida | `1.2`, color `#ffe3c0`, desde `[3, 4, 5]` |
| Fill direccional | `0.4`, desde `[-4, 2, -2]` |
| `Environment` | preset `studio` |
| `ContactShadows` | opacidad `0.32`, color `#211E1B` (negro de marca) |

Fondo del canvas **transparente** (`gl: { alpha: true }`) para integrarse con el
círculo naranja.

### 4.3 Interacción y pausa del carrusel

La regla clave: **explorar el producto nunca debe hacer que el producto cambie
debajo del dedo.**

1. Al empezar a arrastrar → se detiene la autorotación **y se pausa el
   temporizador del carrusel**.
2. Al soltar → se esperan **2 segundos** (`RESUME_DELAY_MS`).
3. Se reanuda la autorotación y el carrusel **con el tiempo restante**, no
   reiniciando los 10s. Si quedaban 3s, siguen siendo 3s.

El temporizador está implementado con *deadline* + tiempo restante
(`deadlineRef` / `remainingRef`), no con un `setInterval` fijo.

### 4.4 Estado de carga

Mientras el `.glb` del producto activo no ha terminado de cargar, se muestra un
**spinner de helado**: anillo giratorio en blanco con el icono `IoIceCream`
(react-icons) al centro, sobre el círculo naranja.

- Se revela el 3D solo cuando **ese modelo específico** confirmó carga
  (`readyModel === activeModel`).
- El spinner lleva **`pointer-events-none`**, condición indispensable: la
  versión anterior usaba un PNG que, aun con `opacity-0`, seguía capturando el
  puntero e **impedía arrastrar el modelo**.

---

## 5. Estructura responsive

El punto de corte es **`lg` (1024px)**.

### Escritorio (`lg+`)

```
┌──────────────────────────────────────────────┐
│  logo                         nav (4 links)  │
├──────────────────────┬───────────────────────┤
│  eyebrow             │                       │
│  H1 (Prata)          │    ●  círculo + 3D    │
│  [CTA naranja] [CTA] │                       │
├──────────────────────┴───────────────────────┤
│  ▢ ▢ ▢ ▢ ▢ ▢   franja de productos           │
└──────────────────────────────────────────────┘
```

Grilla de dos columnas `1.05fr / 0.95fr`, contenido centrado verticalmente,
franja a lo ancho al pie. Altura fija `calc(100dvh - 6rem)` con `overflow-hidden`:
**todo entra en una pantalla**.

### Móvil / tablet (`< lg`)

```
┌────────────────────────┐
│  logo            ☰     │
├────────────────────────┤
│   eyebrow (centrado)   │
│                        │
│      ●  círculo        │
│         + 3D           │   ← protagonista, grande
│                        │
│   ▢ ▢ ▢ ▢  franja      │
│                        │
│   H1 (centrado)        │
│   [CTA] [CTA]          │
└────────────────────────┘
```

El producto va **primero**: en móvil el 3D es lo que engancha, no el titular.

**Cómo se logra el reordenamiento sin duplicar el Canvas:** el contenedor de la
grilla usa **`display: contents` en móvil**. Eso hace que el copy y el modelo se
conviertan en hijos directos del `<section>`, permitiendo ordenarlos con `order`
**junto a la franja** — que en escritorio vive fuera de la grilla. Desde `lg`, el
contenedor vuelve a ser `grid` y todo recupera las dos columnas.

> Era imprescindible **no duplicar el `<canvas>`**: dos instancias de WebGL
> habrían duplicado el consumo de memoria GPU.

**Ajustes móviles:**

- Círculo: `min(68vw, 310px)` — domina la vista.
- Franja: visible (antes estaba oculta), tiles de `80px` con scroll horizontal
  que deja ver el corte del siguiente como gancho.
- Eyebrow, H1 y CTAs **centrados**; alineados a la izquierda en escritorio.
- `pb-8` bajo el modelo para separar la sombra del carrusel.

---

## 6. Navegación

[`components/layout/Navbar.tsx`](../components/layout/Navbar.tsx) — sticky,
altura `6rem`, fondo `main`.

- **Escritorio:** logo a la izquierda, 4 links a la derecha (Inicio, Menú,
  Nosotros, Contacto) en Archivo, con hover en naranja.
- **Móvil:** logo a la izquierda, icono hamburguesa (`IoMenu`) a la derecha.

### Panel deslizante (móvil)

Decisión de diseño: en lugar del típico panel blanco con links pequeños, el
drawer usa el **negro de marca `#211E1B`** con los links en **Prata a `text-3xl`**.
Hace eco del badge oscuro del logo, le da un carácter propio frente a la página
clara, y la serif refuerza el relato de herencia. Cierra con el sello
`Ibarra · Ecuador · desde 1896` en Archivo con `tracking` amplio.

- Entra desde la derecha, ancho `min(82vw, 340px)`, `duration-300 ease-out`.
- Fondo atenuado con `backdrop-blur`.
- **Accesibilidad:** `role="dialog"`, `aria-modal`, `aria-expanded`,
  `aria-controls`; cierra con **Escape**, con clic en el fondo y al pulsar un
  link; **bloquea el scroll de la página** mientras está abierto y lo restaura
  al cerrar; respeta `motion-reduce`.

---

## 7. Principios a conservar

1. **El producto es el héroe.** Cualquier cambio debe mantener el 3D como el
   primer elemento con el que el visitante interactúa.
2. **Un solo Canvas.** Nunca montar una segunda instancia de WebGL.
3. **Nada encima del modelo.** Cualquier capa sobre el canvas necesita
   `pointer-events-none`, o se rompe el arrastre.
4. **La exploración manda sobre la automatización.** Si el usuario interactúa,
   el carrusel espera.
5. **Colores solo desde los tokens.** Sin hex sueltos en componentes.
6. **Restricción con la serif.** Prata en titulares y menú móvil; el resto en
   Archivo.
