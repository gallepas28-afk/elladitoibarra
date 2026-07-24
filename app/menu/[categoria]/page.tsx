import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CartaCategoria from "@/components/carta/CartaCategoria";
import { menus } from "@/components/home/menu/menus";

/* Solo existen las dos categorías de `menus.ts`. Con esto, cualquier otra
   URL devuelve 404 sin intentar renderizarse bajo demanda. */
export const dynamicParams = false;

export function generateStaticParams() {
  return menus.map((entrada) => ({ categoria: entrada.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria: slug } = await params;
  const categoria = menus.find((entrada) => entrada.slug === slug);
  return {
    title: categoria
      ? `${categoria.titulo} — El Ladito Ibarra`
      : "El Ladito Ibarra",
  };
}

export default async function PaginaCategoria({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria: slug } = await params;
  const categoria = menus.find((entrada) => entrada.slug === slug);

  /* Con `dynamicParams = false` esto no se alcanza en runtime, pero
     estrecha el tipo: `find` devuelve `MenuCategoria | undefined`. */
  if (!categoria) notFound();

  return <CartaCategoria categoria={categoria} />;
}
