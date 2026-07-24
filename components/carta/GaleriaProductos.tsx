"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
        className="lg:flex lg:justify-center"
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

      {/* ===== Desktop: 3 columnas ajustadas al alto de la pantalla ===== */}
      {/* Las tarjetas derivan su alto del viewport (ver Tarjeta*), así que la
          galería completa —incluido el CTA— cabe en una pantalla. El ancho
          sale del aspect 2:3 y el grupo se centra con padding lateral. */}
      <div className="hidden lg:flex lg:w-full lg:justify-center lg:items-start lg:gap-6">
        <div className="flex flex-col items-center gap-6">
          {izquierda.map((producto) => (
            <TarjetaCatalogo
              key={producto.id}
              producto={producto}
              activo={producto.id === activo.id}
              onVer={onVer}
            />
          ))}
        </div>

        {/* Sticky mantiene la tarjeta (y su CTA) a la vista mientras el
            usuario recorre catálogos largos — el objetivo del brief. En
            reposo queda alineada al top de las laterales. `self-start`
            es imprescindible: sin él, el grid estira la celda a la altura
            de la fila y el sticky no tendría recorrido. */}
        <div className="sticky top-6 self-start">{enfoque}</div>

        <div className="flex flex-col items-center gap-6">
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
