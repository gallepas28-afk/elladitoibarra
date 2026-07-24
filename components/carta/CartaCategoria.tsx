"use client";

import Link from "next/link";
import { useState } from "react";
import type { MenuCategoria } from "@/components/home/menu/menus";
import ChipsCategorias from "./ChipsCategorias";
import GaleriaProductos from "./GaleriaProductos";
import { productosPorCategoria } from "./productos";

export default function CartaCategoria({
  categoria,
}: {
  categoria: MenuCategoria;
}) {
  const productos = productosPorCategoria[categoria.slug];

  /* Inicial: el primer producto del catálogo — determinista, mismo valor
     en servidor y cliente, sin riesgo de hydration mismatch. */
  const [activoId, setActivoId] = useState(productos[0]?.id ?? null);

  /* Favoritos de sesión. Viven aquí (no en la tarjeta) para sobrevivir a
     los cambios de producto activo. Sin persistencia en esta fase. */
  const [favoritos, setFavoritos] = useState<ReadonlySet<string>>(new Set());
  const toggleFavorito = (id: string) =>
    setFavoritos((previos) => {
      const siguientes = new Set(previos);
      if (siguientes.has(id)) {
        siguientes.delete(id);
      } else {
        siguientes.add(id);
      }
      return siguientes;
    });

  const activo = productos.find((p) => p.id === activoId) ?? null;

  return (
    <main className="min-h-dvh w-full bg-elladito-dark-brown pb-20">
      <div className="mx-auto w-full max-w-330 px-6 pt-8 lg:px-14">
        <ChipsCategorias activa={categoria.slug} />
      </div>

      {/* Banner divisor: borde a borde, fuera del max-w del contenido. */}
      <div className="mt-6 w-full bg-elladito-ink py-4 lg:mt-8 lg:py-5">
        <h1 className="text-center font-serif text-2xl text-elladito-text-light lg:text-4xl">
          {categoria.titulo}
        </h1>
      </div>

      {/* Padding lateral mínimo: la galería rompe el max-w del contenido y
          va casi de borde a borde, para que las fotos manden. */}
      <div className="mx-auto w-full max-w-[1800px] px-3 pt-10 lg:px-4 lg:pt-14">
        {activo ? (
          <GaleriaProductos
            productos={productos}
            activo={activo}
            onVer={setActivoId}
            favoritos={favoritos}
            onToggleFavorito={toggleFavorito}
          />
        ) : (
          /* Categoría sin productos cargados todavía. */
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <p className="font-sans text-sm font-semibold uppercase tracking-[0.2em] text-elladito-primary">
              Carta en preparación
            </p>
            <p className="max-w-md font-sans text-lg text-elladito-text-light/60">
              Estamos preparando esta carta. Muy pronto podrás ver aquí todas
              las opciones.
            </p>
            <Link href="/#menu" className="btn-elladito-primary mt-4">
              Volver al inicio
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
