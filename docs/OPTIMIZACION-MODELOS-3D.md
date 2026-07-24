# 🧊 Optimización de modelos 3D (.glb) del Hero

> **Para quién es este documento**
> Para cualquier sesión de Claude (u otra persona) a la que se le pida **cargar
> nuevos modelos 3D** al Hero. Los `.glb` que entrega el usuario vienen de
> **Meshy AI** y pesan entre **11 y 43 MB cada uno**. Subirlos sin optimizar
> rompe la experiencia y el despliegue. Este proceso los deja en **0.3–2.6 MB**
> (~95% de reducción) sin pérdida visual perceptible.

---

## 0) Contexto: por qué pesan tanto

Los modelos generados por Meshy AI traen **dos** frentes de peso, y hay que
atacar ambos:

| Frente | Qué trae el modelo original | Impacto |
|---|---|---|
| **Geometría** | ~630k vértices con atributos en `f32` e índices `u32` | ~32 MB en el peor caso (producto3) |
| **Texturas** | 3 mapas JPEG de **2048×2048** (baseColor, normal, metallicRoughness) | ~11 MB |

Por eso el comando usa **Draco** (geometría) **y** **WebP + resize** (texturas).
Aplicar solo uno de los dos deja la mitad del problema sin resolver.

---

## 1) Requisitos

**No hay que instalar nada.** `npx` descarga la herramienta al vuelo y trae
empaquetado todo lo necesario:

- **Draco** → incluido vía `draco3dgltf`
- **WebP** → incluido vía `sharp`

Solo se requiere **Node.js**, que ya está en el proyecto.

> ⚠️ La única excepción sería usar `--texture-compress ktx2`, que sí exige
> instalar aparte el binario `toktx` de KTX-Software. **No lo usamos**: WebP es
> suficiente y no añade dependencias.

---

## 2) Paso a paso

### Paso 0 — Respaldar los originales

Los `.glb` originales **no deben quedar en `public/`** (los serviría y los
subiría al repo). Antes de tocar nada, confirmar que el usuario tiene respaldo
o crear uno **fuera de `public/`**.

### Paso 1 — Inspeccionar

Desde `public/home/hero/`:

```bash
npx --yes @gltf-transform/cli@latest inspect productoN.glb
```

Mirar dos bloques de la salida:

- **MESHES** → nº de vértices y tamaño de la geometría.
- **TEXTURES** → `resolution` y `size` de cada mapa.

Si aparecen texturas de **2048×2048 o más**, el `--texture-size 1024` será la
mayor ganancia. Si el `renderVertexCount` está en cientos de miles, Draco será
la otra mitad.

### Paso 2 — Optimizar

```bash
npx --yes @gltf-transform/cli@latest optimize productoN.glb _opt/productoN.glb \
  --compress draco \
  --texture-compress webp \
  --texture-size 1024
```

**Salida a una carpeta aparte (`_opt/`)** para poder comparar antes de
reemplazar. El original queda intacto.

Para procesar todos de una vez (tarda unos minutos por el encoding Draco —
conviene correrlo en segundo plano):

```bash
mkdir -p _opt
for f in producto1 producto2 producto3 producto4 producto5 producto6 producto7; do
  npx --yes @gltf-transform/cli@latest optimize "$f.glb" "_opt/$f.glb" \
    --compress draco --texture-compress webp --texture-size 1024
done
```

#### Qué hace cada flag

| Flag | Efecto |
|---|---|
| `optimize` | Pipeline completo: además de lo de abajo, elimina nodos/materiales sin usar (`prune`), suelda vértices duplicados (`weld`) y cuantiza datos |
| `--compress draco` | Comprime la **geometría**. Añade la extensión `KHR_draco_mesh_compression` |
| `--texture-compress webp` | Reempaqueta las **texturas** a WebP. Añade `EXT_texture_webp` |
| `--texture-size 1024` | Reduce cualquier textura a máx. 1024px de lado |

### Paso 3 — Verificar la optimización

```bash
npx --yes @gltf-transform/cli@latest inspect _opt/productoN.glb | \
  grep -iE "draco|webp|1024x1024|extensionsUsed"
```

Debe aparecer:

```
extensionsUsed  │ EXT_texture_webp, KHR_draco_mesh_compression
image/webp ... 1024x1024
```

Comparar pesos: `ls -la productoN.glb _opt/productoN.glb`

### Paso 4 — Reemplazar

**Mantener los mismos nombres de archivo** para no tener que tocar
`products.ts`:

```bash
mkdir -p _orig
for f in producto1 producto2 producto3 producto4 producto5 producto6 producto7; do
  mv "$f.glb" "_orig/$f.glb" && mv "_opt/$f.glb" "$f.glb"
done
rmdir _opt
```

### Paso 5 — Validar el render en el navegador (obligatorio)

⚠️ **No basta con que el peso baje.** Hay que confirmar que el modelo se ve
bien. Levantar `pnpm dev` y revisar visualmente al menos:

1. El modelo **más comprimido** (el que más porcentaje bajó).
2. Que la consola no arroje errores.
3. Que el decodificador Draco cargue (peticiones a `draco_decoder.wasm`).

### Paso 6 — Limpiar

Sacar `_orig/` de `public/` (moverlo fuera del proyecto o eliminarlo si el
usuario ya tiene respaldo). **Nunca dejarlo dentro de `public/`.**

---

## 3) Resultado de referencia (2026-07-23)

| Modelo | Antes | Después | Reducción |
|---|---|---|---|
| producto1 | 19.4 MB | 0.90 MB | 95% |
| producto2 | 14.6 MB | 0.74 MB | 95% |
| producto3 | 40.9 MB | 2.59 MB | 94% |
| producto4 | 15.7 MB | 0.78 MB | 95% |
| producto5 | 16.8 MB | 0.89 MB | 95% |
| producto6 | 11.2 MB | 0.35 MB | 97% |
| producto7 | 20.8 MB | 1.12 MB | 95% |
| **Total** | **140 MB** | **7.5 MB** | **~95%** |

Ejemplo concreto de texturas en producto3: baseColor pasó de **3.92 MB JPEG
2048px** a **203 KB WebP 1024px**. La memoria GPU por textura bajó de
**22.4 MB a 5.6 MB** — beneficio extra en dispositivos de gama baja.

---

## 4) Registrar el modelo en el código

Tras optimizar, añadir el modelo en
[`components/home/hero/products.ts`](../components/home/hero/products.ts):

```ts
{
  image: "/home/hero/productoN.png",
  alt: "Descripción real del sabor",   // se usa como texto accesible
  width: 512,                          // dimensiones reales del PNG
  height: 768,
  background: "bg-elladito-primary",   // alterna con bg-elladito-secondary
  model: "/home/hero/productoN.glb",   // opcional: si falta, no hay 3D
}
```

**No hay que ajustar la escala del modelo.** `HeroModelViewer` normaliza
automáticamente cualquier `.glb` por su *bounding box*
(`2.3 / max(x, y, z)`), así que modelos en escalas arbitrarias encajan solos.

Para obtener las dimensiones reales de un PNG:

```bash
node -e "const b=require('fs').readFileSync('public/home/hero/productoN.png');
console.log(b.readUInt32BE(16)+'x'+b.readUInt32BE(20))"
```

---

## 5) Ajustes finos

- **Si a 1024px se ve borroso de cerca:** subir a `--texture-size 2048` y volver
  a medir. Es el dial calidad/peso.
- **Si se quiere evitar el CDN externo de Draco:** usar `--compress meshopt` en
  vez de `draco`. El decodificador de meshopt viene empaquetado en drei; el de
  Draco se descarga de un CDN en runtime (ver
  [PENDIENTES-OPTIMIZACION.md](./PENDIENTES-OPTIMIZACION.md)).

---

## 6) Errores a evitar

| ❌ No hacer | ✅ En su lugar |
|---|---|
| Subir `.glb` sin optimizar a `public/` | Correr siempre el pipeline del Paso 2 |
| Dejar `_orig/` o `_opt/` dentro de `public/` | Sacarlos del proyecto tras validar |
| Dar por buena la optimización solo por el peso | Validar el render en navegador (Paso 5) |
| Renombrar los `.glb` al reemplazar | Mantener nombres y no tocar `products.ts` |
| Precargar todos los modelos a la vez | Ya resuelto en código: solo se precarga el siguiente, en *idle* |
