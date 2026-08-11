# 🚀 Pendientes de optimización

> **Estado actual (2026-07-23):** los 7 modelos suman **7.5 MB** tras la
> optimización con gltf-transform, y solo se descargan **2 a la vez** (el activo
> y el siguiente, en *idle*). El peso ya no bloquea el despliegue.
>
> Los pendientes de abajo importan **cuando se escale a más modelos** o cuando
> se quiera eliminar la dependencia de CDNs externos en runtime.

---

## Prioridad 1 — Mover los `.glb` a Cloudflare R2

**El usuario ya gestiona una cuenta de R2.**

### Por qué

Hoy los `.glb` viven en `public/`, lo que significa que:

- Viajan dentro del **repositorio de Git**. Git no libera espacio al reemplazar
  binarios: cada versión nueva de un modelo engorda el historial **para
  siempre**.
- Viajan dentro del **artefacto de despliegue** de Vercel. Cada deploy sube y
  distribuye esos MB a cada región edge, los visite alguien o no.
- ⚠️ **GitHub rechaza de forma dura archivos >100 MB** sin Git LFS. Hoy ningún
  modelo se acerca, pero un `.glb` sin optimizar de Meshy podría.

### Cómo funciona

1. Subir los `.glb` optimizados a un bucket de R2.
2. **Conectar un dominio propio** al bucket (ej. `cdn.elladitoibarra.com`) desde
   el dashboard de Cloudflare. Este paso es el clave: la URL `*.r2.dev` que R2
   da por defecto es solo para pruebas (con rate-limit y sin control de caché).
   El dominio custom es lo que activa la red de Cloudflare como CDN.
3. En `products.ts`, cambiar la ruta local por la URL absoluta:

   ```ts
   model: "https://cdn.elladitoibarra.com/producto2.v1.glb"
   ```

   `useGLTF` acepta cualquier URL absoluta — internamente hace un `fetch()`
   normal, así que no hay cambios de código más allá de la cadena.

Con eso, la petición sale al *anycast* de Cloudflare, que la enruta al punto de
presencia más cercano. En *cache hit* responde en milisegundos sin tocar el
bucket; en *miss* jala el archivo una vez y lo cachea para esa zona.

### Ganancias concretas

- **Deploys más rápidos y ligeros**: se puede actualizar un modelo sin volver a
  desplegar la app, y el repo deja de crecer con binarios.
- **Conexión separada de los recursos críticos**: el navegador usa pools de
  conexión por origen, así que el `.glb` pesado deja de competir en la misma
  cola de prioridad que las fuentes y el render inicial.
- **Cacheo inmutable**: al desacoplarse del ciclo de deploy, se les puede poner
  `Cache-Control: public, max-age=31536000, immutable` usando **nombres
  versionados** (`producto2.v2.glb`). Un visitante recurrente no vuelve a
  descargarlos nunca.
- **Sin costo de egress**: es la diferencia real de R2 frente a S3. Cloudflare
  no cobra el ancho de banda de salida.

### ⚠️ Al implementar, no olvidar

- **CORS**: la petición cruza de `elladitoibarra.com` a `cdn.elladitoibarra.com`.
  El bucket/dominio necesita headers CORS permitiendo el dominio del sitio, o el
  navegador bloquea la respuesta aunque el archivo exista.
- **R2 no reduce el tamaño**, solo mejora la entrega. La compresión con
  gltf-transform sigue siendo obligatoria
  (ver [OPTIMIZACION-MODELOS-3D.md](./OPTIMIZACION-MODELOS-3D.md)).

---

## Prioridad 2 — Autohospedar los assets que hoy vienen de CDNs externos

Dos recursos se descargan de terceros **en runtime**:

| Recurso | De dónde viene | Peso aprox. |
|---|---|---|
| HDR de `Environment preset="studio"` | CDN de drei | ~1–2 MB |
| Decodificador Draco (`draco_decoder.wasm` + wrapper) | CDN de Google (gstatic) | ~200 KB |

Funcionan sin configurar nada, pero implican que el sitio depende de dos
dominios ajenos para renderizar su elemento principal.

**Opciones:**

- **HDR**: descargar el `.hdr` del preset y servirlo desde `public/` (o R2),
  pasándolo como `<Environment files="/ruta.hdr" />` en vez de `preset=`.
- **Draco**: reoptimizar con `--compress meshopt` en vez de `draco`. El
  decodificador de meshopt **viene empaquetado en drei**, así que desaparece la
  llamada al CDN. Conviene medir si el peso resultante es comparable.

---

## Prioridad 3 — Preparar el escalado a más modelos

El código actual está pensado para **7 productos**. Al crecer, revisar:

### 3.1 Estrategia de carga

Ya implementado en
[`HeroModelViewer.tsx`](../components/home/hero/HeroModelViewer.tsx): solo se
precarga **el siguiente** modelo, y en `requestIdleCallback`. Esto **no** hay
que cambiarlo al añadir modelos — escala solo, porque la ventana de descarga es
constante (2 modelos) sin importar cuántos haya en el catálogo.

### 3.2 Liberar memoria GPU (lo más importante al escalar)

⚠️ **Este es el punto que más va a doler con muchos modelos.** `useGLTF` cachea
las escenas que carga y **no las libera**. Con 7 modelos el consumo es
aceptable; con 20–30 el navegador puede quedarse sin memoria de video en
dispositivos de gama baja.

Cuando el catálogo crezca, implementar un descarte de los modelos que ya salieron
de la ventana activa:

```ts
useGLTF.clear(url); // libera la escena cacheada de esa URL
```

La lógica sugerida: mantener en caché solo el modelo activo, el anterior y el
siguiente; limpiar el resto.

### 3.3 Presupuesto de peso

Con `--texture-size 1024` cada modelo queda en **0.3–2.6 MB**. Antes de subir un
lote grande, calcular el total y decidir si conviene bajar a 512px para los
modelos que nunca protagonizan en pantallas grandes.

### 3.4 Nivel de detalle por dispositivo

Si se llega a muchos modelos, considerar servir **dos variantes** (una a 512px
de textura para móvil, otra a 1024/2048 para escritorio) y elegir según
`window.matchMedia`. Solo vale la pena si la métrica real lo justifica.

### 3.5 Datos del catálogo

`products.ts` es un array en el bundle del cliente. Con muchos productos
conviene moverlo a un JSON servido aparte o a un CMS, para no inflar el bundle
inicial con metadata de modelos que quizá nunca se muestren.

---

## Prioridad 4 — Detalles menores

- **Flash de geometría sin textura**: si se hace **clic manual** a un producto
  que aún no fue precargado, aparece un instante la malla sin textura mientras
  cargan los WebP. En el flujo automático del carrusel no ocurre (el siguiente
  ya viene precargado completo). Se corregiría esperando también a las texturas
  antes de revelar el 3D.
- **Aviso de LCP en consola**: Next sugiere `loading="eager"` para el PNG del
  producto. Es informativo; revisar si aún aplica ahora que el protagonista es
  3D y el PNG solo vive en la franja.
