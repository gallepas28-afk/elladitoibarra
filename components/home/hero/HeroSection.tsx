"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoIceCream } from "react-icons/io5";
import { products } from "./products";

const HeroModelViewer = dynamic(() => import("./HeroModelViewer"), {
  ssr: false,
});

/** Tiempo que cada producto permanece como protagonista. */
const DISPLAY_MS = 10_000;
/** Duración del crossfade entre protagonistas. */
const FADE_MS = 300;

/* Modelo por defecto que mantiene el Canvas estable cuando el
   producto activo no tiene .glb (el visor queda oculto). */
const DEFAULT_MODEL = products.find((p) => p.model)?.model ?? "";

/* Spinner de carga: anillo giratorio con un icono de helado al centro. */
function IceCreamSpinner() {
  return (
    <span className="relative flex h-20 w-20 items-center justify-center md:h-24 md:w-24">
      <span className="absolute inset-0 animate-spin rounded-full border-4 border-elladito-text-light/30 border-t-elladito-text-light" />
      <IoIceCream
        aria-hidden="true"
        className="h-9 w-9 text-elladito-text-light md:h-11 md:w-11"
      />
    </span>
  );
}

export default function HeroSection() {
  /* Arranca en el primer producto del catálogo (products[0]). */
  const [active, setActive] = useState(0);
  /* `displayed` va detrás de `active` durante el fade-out;
     mientras difieren, el protagonista está en transición. */
  const [displayed, setDisplayed] = useState(0);
  const transitioning = active !== displayed;
  const stripRef = useRef<HTMLDivElement>(null);

  /* URL del último modelo 3D que terminó de cargar — mientras el
     modelo del producto mostrado no coincida, se ve el spinner. */
  const [readyModel, setReadyModel] = useState<string | null>(null);
  const handleModelReady = useCallback((url: string) => {
    setReadyModel(url);
  }, []);

  /* Temporizador pausable que conserva el tiempo restante. */
  const deadlineRef = useRef(0);
  const remainingRef = useRef(DISPLAY_MS);
  const pausedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const advance = useCallback(() => {
    setActive((current) => (current + 1) % products.length);
  }, []);

  useEffect(() => {
    remainingRef.current = DISPLAY_MS;
    if (pausedRef.current) return;
    deadlineRef.current = Date.now() + DISPLAY_MS;
    timerRef.current = setTimeout(advance, DISPLAY_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [active, advance]);

  const pauseCarousel = useCallback(() => {
    if (pausedRef.current) return;
    pausedRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    remainingRef.current = Math.max(0, deadlineRef.current - Date.now());
  }, []);

  const resumeCarousel = useCallback(() => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    deadlineRef.current = Date.now() + remainingRef.current;
    timerRef.current = setTimeout(advance, remainingRef.current);
  }, [advance]);

  /* Crossfade: fade-out → swap de protagonista → fade-in. */
  useEffect(() => {
    if (active === displayed) return;
    const id = setTimeout(() => setDisplayed(active), FADE_MS);
    return () => clearTimeout(id);
  }, [active, displayed]);

  /* Desplaza la franja para mantener el producto activo a la vista,
     sin afectar el scroll vertical de la página. */
  useEffect(() => {
    const strip = stripRef.current;
    const tile = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !tile) return;
    strip.scrollTo({
      left: tile.offsetLeft - (strip.clientWidth - tile.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  const featured = products[displayed];
  /* URL del modelo del protagonista (o el por defecto si no tuviera). */
  const activeModel = featured.model ?? DEFAULT_MODEL;
  /* El 3D se vuelve interactivo en cuanto su modelo específico terminó
     de cargar; hasta entonces se ve el spinner de helado. */
  const modelVisible = readyModel === activeModel;
  /* Solo se precarga el modelo del siguiente producto en la secuencia
     (no todo el catálogo) — ver HeroModelViewer.usePreloadOnIdle. */
  const nextModel = products[(active + 1) % products.length].model;

  return (
    <section
      id="hero"
      className="flex min-h-[calc(100dvh-6rem)] w-full flex-col justify-center gap-6 py-6 lg:h-[calc(100dvh-6rem)] lg:justify-start lg:gap-0 lg:overflow-hidden lg:py-0"
    >
      {/* Eyebrow — en móvil encabeza la sección */}
      <p className="order-1 px-6 text-center font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-elladito-primary lg:hidden">
        Heladería · Cafetería · Tradición
      </p>

      {/* `contents` en móvil deja que el copy y el modelo se ordenen junto
          a la franja; desde lg vuelve a ser la grilla de dos columnas. */}
      <div className="contents lg:mx-auto lg:grid lg:min-h-0 lg:w-full lg:max-w-330 lg:flex-1 lg:grid-cols-[1.05fr_0.95fr] lg:content-center lg:items-center lg:gap-12 lg:px-14">
        <div className="order-4 px-6 text-center lg:order-0 lg:px-0 lg:text-left">
          <p className="mb-6 hidden font-sans text-xs font-semibold uppercase tracking-[0.32em] text-elladito-primary lg:block">
            Heladería · Cafetería · Tradición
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

        {/* pb en móvil: deja respirar la sombra del círculo para que no
            choque visualmente con la franja de productos. */}
        <div className="order-2 flex items-center justify-center pb-8 lg:order-0 lg:pb-0">
          <div className="relative flex h-[min(68vw,310px)] w-[min(68vw,310px)] shrink-0 items-center justify-center rounded-full bg-elladito-primary shadow-elladito-lg shadow-elladito-primary/30 lg:h-[clamp(240px,44vh,480px)] lg:w-[clamp(240px,44vh,480px)]">
            {/* Capa protagonista con crossfade */}
            <div
              className={`absolute -inset-[16%] transition-opacity duration-300 ${
                transitioning ? "opacity-0" : "opacity-100"
              }`}
            >
              {/* Visor 3D siempre montado y accesible: sin capas encima
                  que capturen el puntero, se puede arrastrar libremente. */}
              <div className="absolute inset-0">
                {DEFAULT_MODEL && (
                  <HeroModelViewer
                    modelUrl={activeModel}
                    preloadUrl={nextModel}
                    onModelReady={handleModelReady}
                    onInteractionStart={pauseCarousel}
                    onInteractionEnd={resumeCarousel}
                  />
                )}
              </div>
              {/* Spinner de helado mientras el modelo activo carga.
                  pointer-events-none para no bloquear el arrastre del 3D. */}
              <div
                className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                  modelVisible ? "opacity-0" : "opacity-100"
                }`}
              >
                <IceCreamSpinner />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Franja carrusel de productos */}
      <div
        ref={stripRef}
        className="order-3 flex w-full items-end gap-2.5 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:order-0 lg:gap-4 lg:px-10 lg:pb-8"
      >
        {products.map((product, index) => (
          <button
            key={product.image}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Ver ${product.alt}`}
            aria-pressed={index === active}
            className={`relative aspect-square w-20 shrink-0 cursor-pointer overflow-hidden rounded-elladito-md sm:w-24 lg:max-h-[19dvh] lg:w-[calc((100%-5rem)/6)] ${product.background}`}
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
    </section>
  );
}
