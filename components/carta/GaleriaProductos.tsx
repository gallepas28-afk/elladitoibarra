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
