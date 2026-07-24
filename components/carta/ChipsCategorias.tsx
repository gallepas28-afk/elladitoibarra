"use client";

import Image from "next/image";
import Link from "next/link";
import { menus, type SlugCategoria } from "@/components/home/menu/menus";

/* Imagen de cada chip — vive aquí y no en menus.ts porque es un asset
   exclusivo de esta vista, no de la sección del home. */
const IMAGEN_CHIP: Record<SlugCategoria, string> = {
  desayunos: "/menus/opcion_desayunos.png",
  helados: "/menus/opcion_helados.png",
};

export default function ChipsCategorias({ activa }: { activa: SlugCategoria }) {
  return (
    <nav
      aria-label="Categorías del menú"
      className="flex justify-center gap-4 lg:gap-8"
    >
      {menus.map((categoria) => {
        const esActiva = categoria.slug === activa;
        return (
          <Link
            key={categoria.slug}
            href={`/menu/${categoria.slug}`}
            aria-current={esActiva ? "page" : undefined}
            className={`relative block aspect-[9/5] h-20 overflow-hidden rounded-full transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-elladito-primary lg:h-28 ${
              esActiva ? "opacity-100" : "opacity-60 hover:opacity-80"
            }`}
          >
            <Image
              src={IMAGEN_CHIP[categoria.slug]}
              alt={categoria.titulo}
              fill
              sizes="(max-width: 1024px) 40vw, 260px"
              className="object-cover"
            />
          </Link>
        );
      })}
    </nav>
  );
}
