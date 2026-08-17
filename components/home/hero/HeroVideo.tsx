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

  /* La capa que llega al frente arranca desde el inicio y en silencio
     (muted explícito: requisito de autoplay en móviles). Si el video ya
     tiene datos al momento del cambio, se marca listo aquí mismo — el
     evento canplay pudo haberse disparado antes de enganchar el listener. */
  const front = buffer.front;
  useEffect(() => {
    const video = (front === 0 ? videoA : videoB).current;
    if (!video) return;
    video.muted = true;
    video.currentTime = 0;
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      setReady(true);
    }
    video.play().catch(() => {
      /* autoplay bloqueado: el video queda en frame 0, sin romper nada */
    });
  }, [front]);

  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      {([0, 1] as const).map((index) => (
        <video
          key={index}
          ref={index === 0 ? videoA : videoB}
          src={buffer.urls[index]}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onCanPlay={(event) => {
            if (index !== buffer.front) return;
            setReady(true);
            /* reintento de reproducción por si el play() del efecto corrió
               antes de que hubiera datos */
            event.currentTarget.play().catch(() => {});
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
