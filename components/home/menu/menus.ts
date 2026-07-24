export type SlugCategoria = "desayunos" | "helados";

export type MenuCategoria = {
  slug: SlugCategoria;
  /** Nombre de la categoría — Prata, sobre la foto. */
  titulo: string;
  /** Propuesta de valor — Archivo, revelada al expandir. */
  descripcion: string;
  imagen: string;
  alt: string;
  /** Lado desde el que la tarjeta entra en el reveal por scroll. */
  desde: "izquierda" | "derecha";
};

/* Fuente única de verdad de la sección: alimenta las tarjetas y también
   `generateStaticParams` de /menu/[categoria], para que el slug y el copy no
   vivan duplicados en dos archivos. */
export const menus: MenuCategoria[] = [
  {
    slug: "desayunos",
    titulo: "Desayunos de Casa",
    descripcion: "Deliciosos desayunos como hechos en casa.",
    imagen: "/home/menus/menu_desayunos.png",
    alt: "Desayuno servido en vajilla de barro: pan, huevos, salchichas y salsas",
    desde: "izquierda",
  },
  {
    slug: "helados",
    titulo: "Helados de Paila",
    descripcion:
      "Helados artesanales hechos con fruta 100% naturales, sin químicos.",
    imagen: "/home/menus/menu_helados.png",
    alt: "Bandejas de helado artesanal de paila en vitrina, con cuchara de madera",
    desde: "derecha",
  },
];
