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
            className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-47 w-47 -translate-x-1/2 -translate-y-1/2 lg:h-[clamp(200px,22vw,340px)] lg:w-[clamp(200px,22vw,340px)]"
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
