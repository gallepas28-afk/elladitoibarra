"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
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
  const reducir = useReducedMotion();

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
    <div className="relative aspect-[2/3] w-full overflow-hidden lg:h-[calc(100dvh-25rem)] lg:max-h-136 lg:min-h-80 lg:w-auto">
      <Image
        src={producto.imagenDetalle}
        alt={producto.alt}
        fill
        sizes="(max-width: 1024px) 90vw, 33vw"
        className="object-cover"
      />

      {/* Cabecera de valor: nombre + copy a la izquierda, precio anclado
          a la derecha. Escala alineada a la tarjeta lateral (el nombre usa
          el mismo tamaño), para que la central se sienta de la misma familia
          y no desproporcionada. */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-elladito-text-main/70 px-4 py-3 backdrop-blur-sm">
        <div>
          <h2 className="font-serif text-lg text-elladito-text-light lg:text-xl">
            {producto.nombre}
          </h2>
          <p className="mt-1 font-sans text-xs text-elladito-text-light/90 lg:text-sm">
            {producto.copy}
          </p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-elladito-primary font-sans text-xs font-bold text-elladito-text-light lg:h-12 lg:w-12">
          {producto.precio}
        </span>
      </div>

      {/* Pie de acción: Agregar (visual, sin carrito) + favorito. Mismo peso
          visual de píldora que el CTA "Ver" de las laterales. */}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-elladito-text-main/70 px-4 py-3 backdrop-blur-sm">
        <motion.button
          type="button"
          onClick={manejarAgregar}
          whileTap={reducir ? undefined : { scale: 0.96 }}
          className="flex-1 cursor-pointer rounded-full bg-elladito-primary px-5 py-2 text-center font-sans text-sm font-semibold text-elladito-text-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elladito-text-light"
        >
          {agregado ? "✓ Agregado" : "Agregar"}
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onToggleFavorito(producto.id)}
          aria-pressed={favorito}
          aria-label={`Guardar ${producto.nombre} en favoritos`}
          whileTap={reducir ? undefined : { scale: 0.85 }}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-elladito-ink text-elladito-text-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elladito-primary"
        >
          {favorito ? (
            <IoHeart className="h-5 w-5" />
          ) : (
            <IoHeartOutline className="h-5 w-5" />
          )}
        </motion.button>
      </div>
    </div>
  );
}
