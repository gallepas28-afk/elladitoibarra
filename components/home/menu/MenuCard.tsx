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
