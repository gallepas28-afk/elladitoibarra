"use client";

import Image from "next/image";
import type { Producto } from "./productos";

type Props = {
  producto: Producto;
  /** true cuando este producto es el que está en la tarjeta de enfoque. */
  activo: boolean;
  onVer: (id: string) => void;
};

export default function TarjetaCatalogo({ producto, activo, onVer }: Props) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!activo) onVer(producto.id);
      }}
      aria-disabled={activo}
      aria-label={
        activo ? `${producto.nombre} seleccionado` : `Ver ${producto.nombre}`
      }
      className={`relative block aspect-[2/3] w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-elladito-primary lg:h-[calc(100dvh-13rem)] lg:max-h-176 lg:min-h-80 lg:w-auto ${
        activo ? "cursor-default" : "cursor-pointer"
      }`}
    >
      <Image
        src={producto.imagenCatalogo}
        alt={producto.alt}
        fill
        sizes="(max-width: 1024px) 40vw, 25vw"
        className="object-cover"
      />

      {/* Franja superior: degradado que garantiza la legibilidad del nombre
          sobre cualquier fotografía. */}
      <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent px-4 pt-3 pb-8 text-left">
        <p className="font-serif text-lg text-elladito-text-light lg:text-xl">
          {producto.nombre}
        </p>
      </div>

      {/* Pill CTA — afordancia visual; la acción vive en el botón-tarjeta. */}
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-elladito-primary px-5 py-2 font-sans text-sm font-semibold whitespace-nowrap text-elladito-text-light"
      >
        {activo ? "Seleccionado" : "Ver"}
      </span>
    </button>
  );
}
