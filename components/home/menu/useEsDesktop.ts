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
