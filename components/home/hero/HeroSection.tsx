"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import HeroVideo from "./HeroVideo";
import { products } from "./products";

/** Tiempo que cada producto permanece como protagonista. */
const DISPLAY_MS = 10_000;

/* Video por defecto cuando un producto aún no tiene el suyo. */
const DEFAULT_VIDEO = products.find((p) => p.video)?.video ?? "";

/* Breakpoint del escenario: bajo lg el video es vertical a pantalla
   completa; desde lg vive en el medallón circular (video horizontal). */
const DESKTOP_QUERY = "(min-width: 1024px)";

function suscribirDesktop(onChange: () => void) {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function useEsDesktop() {
  return useSyncExternalStore(
    suscribirDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    /* En SSR se asume móvil; en desktop el buffer del video hace el
       crossfade hacia la variante horizontal tras hidratar. */
    () => false,
  );
}

/* Carrusel de productos. Se instancia dos veces (flotante sobre el video
   en móvil, franja al pie en desktop) — cada instancia centra por su
   cuenta el tile activo sin afectar el scroll vertical de la página. */
function ProductStrip({
  active,
  onSelect,
  className,
  tileClassName,
}: {
  active: number;
  onSelect: (index: number) => void;
  className: string;
  tileClassName: string;
}) {
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const tile = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !tile) return;
    strip.scrollTo({
      left: tile.offsetLeft - (strip.clientWidth - tile.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <div
      ref={stripRef}
      className={`flex items-end overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden ${className}`}
    >
      {products.map((product, index) => (
        <button
          key={product.image}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`Ver ${product.alt}`}
          aria-pressed={index === active}
          className={`relative aspect-square shrink-0 cursor-pointer overflow-hidden rounded-elladito-md ${tileClassName} ${product.background}`}
        >
          <Image
            src={product.image}
            alt={product.alt}
            fill
            sizes="(max-width: 1024px) 30vw, 16vw"
            className="object-contain p-[8%]"
          />
          <div
            className={`absolute inset-0 bg-elladito-text-main transition-opacity duration-500 ${
              index === active ? "opacity-0" : "opacity-45"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function HeroSection() {
  /* Arranca en el primer producto del catálogo (products[0]). */
  const [active, setActive] = useState(0);

  const advance = useCallback(() => {
    setActive((current) => (current + 1) % products.length);
  }, []);

  /* El carrusel avanza solo; la duración del video (10s) coincide con
     DISPLAY_MS, así cada producto completa una vuelta antes de ceder. */
  useEffect(() => {
    const id = setTimeout(advance, DISPLAY_MS);
    return () => clearTimeout(id);
  }, [active, advance]);

  const esDesktop = useEsDesktop();
  const featured = products[active];
  /* Móvil prioriza la variante vertical 9:16; desktop la horizontal. */
  const activeVideo =
    (esDesktop
      ? featured.video
      : (featured.videoPortrait ?? featured.video)) ?? DEFAULT_VIDEO;

  return (
    <section
      id="hero"
      className="w-full lg:flex lg:h-[calc(100dvh-6rem)] lg:flex-col lg:overflow-hidden"
    >
      <div className="lg:mx-auto lg:grid lg:min-h-0 lg:w-full lg:max-w-330 lg:flex-1 lg:grid-cols-[1.05fr_0.95fr] lg:content-center lg:items-center lg:gap-12 lg:px-14">
        {/* ============ ESCENARIO ============
            Móvil: el video toma la pantalla completa y se desliza por
            detrás del semicírculo del navbar (margen negativo igual al
            alto del domo). El carrusel flota sobre el video.
            Desktop: el mismo video vive en el medallón circular. */}
        <div className="relative -mt-[min(46vw,225px)] h-svh w-full overflow-hidden bg-elladito-studio lg:order-2 lg:mt-0 lg:flex lg:h-auto lg:w-auto lg:items-center lg:justify-center lg:overflow-visible lg:bg-transparent">
          {/* El video se asienta hacia el bottom: baja ~18% de pantalla
              para que el producto quede en la mitad inferior, con el
              carrusel superpuesto. El hueco superior lo pinta el fondo
              estudio del escenario y lo corona el domo; el sobrante
              inferior se recorta con el overflow del escenario. */}
          <div className="absolute inset-x-0 top-[10svh] h-svh lg:relative lg:inset-auto lg:top-auto lg:h-[clamp(240px,44vh,480px)] lg:w-[clamp(240px,44vh,480px)] lg:shrink-0 lg:overflow-hidden lg:rounded-full lg:border-8 lg:border-elladito-primary lg:shadow-elladito-lg lg:shadow-elladito-primary/30">
            <HeroVideo videoUrl={activeVideo} label={featured.alt} />
          </div>

        </div>

        {/* Carrusel flotante — solo móvil. Vive en el flujo entre el
            escenario y el copy, montado sobre la línea de unión por su
            margen negativo (siempre la mitad exacta del tile).
            Tamaño fluido: 4 cards completas + media asomada como señal
            de scroll — (100vw − padding lateral − gaps) / 4.5 visibles,
            con tope de 6rem para pantallas anchas. */}
        <ProductStrip
          active={active}
          onSelect={setActive}
          className="relative z-20 -mt-[min(calc((100vw-4.25rem)/8.8),3rem)] gap-3 px-5 lg:hidden"
          tileClassName="w-[min(calc((100vw-4.25rem)/4.4),6rem)]"
        />

        {/* ============ COPY ============ móvil: bajo el fold */}
        <div className="px-6 py-10 text-center lg:order-1 lg:px-0 lg:py-0 lg:text-left">
          <p className="mb-4 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-elladito-primary lg:mb-6 lg:text-xs lg:tracking-[0.32em]">
            Heladería · Cafetería
          </p>
          <h1 className="mx-auto max-w-150 font-serif text-[clamp(1.75rem,7vw,2rem)] leading-[1.22] text-pretty text-elladito-text-main lg:mx-0 lg:text-[clamp(2rem,4.8vh+0.5rem,3.375rem)]">
            El auténtico{" "}
            <span className="text-elladito-primary">Helado de Paila</span> que
            preserva una tradición desde 1896.
          </h1>
          <div className="mt-6 flex flex-wrap justify-center gap-3 lg:mt-11 lg:justify-start lg:gap-4">
            <a href="#menu" className="btn-elladito-primary">
              Descubre la Tradición
            </a>
            <a href="#menu" className="btn-elladito-dark">
              Explora Nuestros Sabores
            </a>
          </div>
        </div>
      </div>

      {/* Franja carrusel al pie — solo desktop */}
      <ProductStrip
        active={active}
        onSelect={setActive}
        className="hidden w-full gap-4 px-10 pb-8 lg:flex"
        tileClassName="max-h-[19dvh] w-[calc((100%-5rem)/6)]"
      />
    </section>
  );
}
