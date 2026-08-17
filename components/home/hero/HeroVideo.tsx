"use client";

import { useEffect, useRef, useState } from "react";
import IceCreamSpinner from "./IceCreamSpinner";

type BufferState = {
  /** URLs cargadas en cada capa de video. */
  urls: [string, string];
  /** Índice de la capa visible (0 o 1). */
  front: 0 | 1;
  /** Última URL solicitada — para detectar el cambio de producto. */
  requested: string;
};

type HeroVideoProps = {
  /** Video del producto protagonista. */
  videoUrl: string;
  /** Descripción accesible del producto mostrado. */
  label: string;
};

/* Reproducción asegurada. React no serializa el atributo `muted` en el
   HTML del servidor, así que el navegador bloquea el autoplay inicial;
   se fuerza muted por propiedad y se reintenta play() cada vez que hay
   una oportunidad (montaje, datos listos, interacción, volver a la
   pestaña). Con el video silenciado, play() programático está permitido. */
function asegurarReproduccion(video: HTMLVideoElement | null) {
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  if (video.paused) {
    video.play().catch(() => {
      /* bloqueado en este instante: otro frente lo reintentará */
    });
  }
}

/**
 * Protagonista en video con transición premium: dos <video> apilados en
 * doble buffer. Al cambiar de producto, la URL nueva se carga en la capa
 * oculta y esta hace crossfade (opacidad + leve zoom-out) sobre la saliente,
 * sin cortes ni parpadeos. Ambas capas permanecen montadas siempre.
 */
export default function HeroVideo({ videoUrl, label }: HeroVideoProps) {
  const [buffer, setBuffer] = useState<BufferState>({
    urls: [videoUrl, videoUrl],
    front: 0,
    requested: videoUrl,
  });
  const [ready, setReady] = useState(false);

  const videoA = useRef<HTMLVideoElement>(null);
  const videoB = useRef<HTMLVideoElement>(null);

  /* Cambio de producto: se ajusta el estado durante el render (patrón
     "derivar estado de props" de React) — la capa trasera recibe la URL
     nueva y pasa al frente, disparando el crossfade por CSS. */
  if (buffer.requested !== videoUrl) {
    const back = buffer.front === 0 ? 1 : 0;
    const urls: [string, string] = [...buffer.urls];
    urls[back] = videoUrl;
    setBuffer({ urls, front: back, requested: videoUrl });
  }

  /* La capa que llega al frente arranca desde el inicio. Si el video ya
     tiene datos al momento del cambio, se marca listo aquí mismo — el
     evento canplay pudo haberse disparado antes de enganchar el listener. */
  const front = buffer.front;
  useEffect(() => {
    const video = (front === 0 ? videoA : videoB).current;
    if (!video) return;
    video.currentTime = 0;
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      setReady(true);
    }
    asegurarReproduccion(video);
  }, [front]);

  /* Frentes de rescate del autoplay: primera interacción del usuario
     (cubre iOS en ahorro de energía y navegadores estrictos) y regreso
     a la pestaña. Son pasivos y baratos; se limpian al desmontar. */
  useEffect(() => {
    const reanudar = () => {
      asegurarReproduccion((front === 0 ? videoA : videoB).current);
    };
    window.addEventListener("pointerdown", reanudar, { passive: true });
    window.addEventListener("keydown", reanudar);
    document.addEventListener("visibilitychange", reanudar);
    return () => {
      window.removeEventListener("pointerdown", reanudar);
      window.removeEventListener("keydown", reanudar);
      document.removeEventListener("visibilitychange", reanudar);
    };
  }, [front]);

  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      {([0, 1] as const).map((index) => (
        <video
          key={index}
          ref={(el) => {
            const ref = index === 0 ? videoA : videoB;
            ref.current = el;
            /* muted por propiedad apenas existe el nodo: el atributo no
               llega en el HTML del servidor y sin él no hay autoplay */
            if (el) {
              el.muted = true;
              el.defaultMuted = true;
            }
          }}
          src={buffer.urls[index]}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onLoadedData={(event) => {
            if (index === buffer.front) asegurarReproduccion(event.currentTarget);
          }}
          onCanPlay={(event) => {
            if (index !== buffer.front) return;
            setReady(true);
            asegurarReproduccion(event.currentTarget);
          }}
          onPlaying={index === buffer.front ? () => setReady(true) : undefined}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
            buffer.front === index
              ? "z-10 scale-100 opacity-100"
              : "z-0 scale-105 opacity-0"
          }`}
        />
      ))}

      {/* Telón de carga: disco naranja de marca con el spinner de helado,
          se desvanece cuando el primer video está listo. */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-elladito-primary transition-opacity duration-500 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <IceCreamSpinner />
      </div>
    </div>
  );
}
