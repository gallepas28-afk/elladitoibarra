import Link from "next/link";
import { notFound } from "next/navigation";
import { menus } from "@/components/home/menu/menus";

/* Solo existen las dos categorías de `menus.ts`. Con esto, cualquier otra URL
   devuelve 404 sin intentar renderizarse bajo demanda. */
export const dynamicParams = false;

export function generateStaticParams() {
  return menus.map((entrada) => ({ categoria: entrada.slug }));
}

export default async function PaginaCategoria({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  /* En Next 16 `params` es una Promise y hay que esperarla. */
  const { categoria: slug } = await params;
  const categoria = menus.find((entrada) => entrada.slug === slug);

  /* Con `dynamicParams = false` esto no se alcanza en runtime, pero estrecha
     el tipo: `find` devuelve `MenuCategoria | undefined`. */
  if (!categoria) notFound();

  return (
    <main className="flex min-h-[calc(100dvh-6rem)] w-full flex-col items-center justify-center gap-6 bg-elladito-secondary px-6 py-24 text-center">
      <h1 className="max-w-2xl font-serif text-4xl text-elladito-text-main md:text-6xl">
        {categoria.titulo}
      </h1>
      <p className="max-w-xl font-sans text-lg text-elladito-text-muted">
        {categoria.descripcion}
      </p>
      <p className="font-sans text-sm font-semibold uppercase tracking-[0.2em] text-elladito-primary">
        Carta en preparación
      </p>
      <Link href="/#menu" className="btn-elladito-dark mt-4">
        Volver al inicio
      </Link>
    </main>
  );
}
