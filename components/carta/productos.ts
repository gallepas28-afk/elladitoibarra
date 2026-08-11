import type { SlugCategoria } from "@/components/home/menu/menus";

export type Producto = {
  /** Clave estable — se usa para el crossfade y el set de favoritos. */
  id: string;
  /** Nombre corto — Prata en los overlays. */
  nombre: string;
  /** Propuesta de valor de lectura rápida — Archivo. */
  copy: string;
  /** Texto listo para mostrar en el badge, con símbolo incluido. */
  precio: string;
  /** Tarjeta de exploración en las columnas laterales (583×875). */
  imagenCatalogo: string;
  /** Tarjeta protagonista del centro (583×875). */
  imagenDetalle: string;
  alt: string;
};

/* Catálogo de la vista de carta — fuente única de verdad. Agregar un
   producto = añadir una entrada aquí + sus dos imágenes en public/menus/.
   La 1ª, 3ª, 5ª… entrada va a la columna izquierda; la 2ª, 4ª… a la
   derecha. Una categoría con [] muestra el estado "Carta en preparación". */
export const productosPorCategoria: Record<SlugCategoria, Producto[]> = {
  helados: [
    {
      id: "vainilla",
      nombre: "Vainilla",
      copy: "La esencia pura de la vainilla, batida a mano en paila de bronce para lograr una textura inigualable.",
      precio: "$2.50",
      imagenCatalogo: "/menus/sabor_vainilla.png",
      imagenDetalle: "/menus/vainilla_select.png",
      alt: "Helado de paila de vainilla",
    },
    {
      id: "chocolate",
      nombre: "Chocolate",
      copy: "Cacao intenso batido en paila de bronce, con la cremosidad que solo logra el helado artesanal.",
      precio: "$2.50",
      imagenCatalogo: "/menus/sabor_chocolate.png",
      imagenDetalle: "/menus/chocolate_select.png",
      alt: "Helado de paila de chocolate",
    },
     {
      id: "vainilla2",
      nombre: "Vainilla",
      copy: "La esencia pura de la vainilla, batida a mano en paila de bronce para lograr una textura inigualable.",
      precio: "$2.50",
      imagenCatalogo: "/menus/sabor_vainilla.png",
      imagenDetalle: "/menus/vainilla_select.png",
      alt: "Helado de paila de vainilla",
    },
    {
      id: "chocolate2",
      nombre: "Chocolate",
      copy: "Cacao intenso batido en paila de bronce, con la cremosidad que solo logra el helado artesanal.",
      precio: "$2.50",
      imagenCatalogo: "/menus/sabor_chocolate.png",
      imagenDetalle: "/menus/chocolate_select.png",
      alt: "Helado de paila de chocolate",
    },
  ],
  desayunos: [],
};
