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
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-elladito-md">
      <Image
        src={producto.imagenDetalle}
        alt={producto.alt}
        fill
        sizes="(max-width: 1024px) 90vw, 35vw"
        className="object-cover"
      />

      {/* Cabecera de valor: nombre + copy a la izquierda, precio anclado
          a la derecha. Mismo glass que las tarjetas del home. */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-elladito-text-main/70 px-5 py-4 backdrop-blur-sm">
        <div>
          <h2 className="font-serif text-2xl text-elladito-text-light lg:text-3xl">
            {producto.nombre}
          </h2>
          <p className="mt-1 font-sans text-sm text-elladito-text-light/90 lg:text-base">
            {producto.copy}
          </p>
        </div>
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-elladito-primary font-sans text-sm font-bold text-elladito-text-light lg:h-16 lg:w-16 lg:text-base">
          {producto.precio}
        </span>
      </div>

      {/* Pie de acción: Agregar (visual, sin carrito) + favorito. */}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-elladito-text-main/70 px-5 py-4 backdrop-blur-sm">
        <motion.button
          type="button"
          onClick={manejarAgregar}
          whileTap={reducir ? undefined : { scale: 0.96 }}
          className="flex-1 cursor-pointer rounded-full bg-elladito-primary px-6 py-3 text-center font-sans text-sm font-semibold text-elladito-text-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elladito-text-light lg:text-base"
        >
          {agregado ? "✓ Agregado" : "Agregar"}
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onToggleFavorito(producto.id)}
          aria-pressed={favorito}
          aria-label={`Guardar ${producto.nombre} en favoritos`}
          whileTap={reducir ? undefined : { scale: 0.85 }}
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-elladito-ink text-elladito-text-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elladito-primary"
        >
          {favorito ? (
            <IoHeart className="h-6 w-6" />
          ) : (
            <IoHeartOutline className="h-6 w-6" />
          )}
        </motion.button>
      </div>
    </div>
  );
}
