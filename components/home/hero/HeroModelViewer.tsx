"use client";

import { Canvas } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
  Preload,
  useGLTF,
} from "@react-three/drei";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box3, Vector3 } from "three";

/** Espera tras soltar el modelo antes de reanudar autorotación y carrusel. */
const RESUME_DELAY_MS = 2000;

/* Precarga solo el siguiente modelo del carrusel, y en tiempo de
   inactividad del navegador — evita competir por ancho de banda con
   el modelo activo y descarta la precarga si el usuario ya avanzó. */
function usePreloadOnIdle(url?: string) {
  useEffect(() => {
    if (!url) return;

    const load = () => useGLTF.preload(url);

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(load, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }

    const id = setTimeout(load, 1500);
    return () => clearTimeout(id);
  }, [url]);
}

/* Carga el .glb, lo centra y lo normaliza a un tamaño uniforme
   (los modelos vienen en escalas arbitrarias). useGLTF suspende hasta
   que la escena esté lista, así que `onReady` solo se dispara una vez
   cargada — el padre lo usa para revelar el 3D y ocultar el PNG. */
function Model({ url, onReady }: { url: string; onReady: () => void }) {
  const { scene } = useGLTF(url);

  const scale = useMemo(() => {
    const size = new Box3().setFromObject(scene).getSize(new Vector3());
    return 2.3 / (Math.max(size.x, size.y, size.z) || 1);
  }, [scene]);

  useEffect(() => {
    onReady();
  }, [scene, onReady]);

  return (
    <Center>
      <primitive object={scene} scale={scale} />
    </Center>
  );
}

type HeroModelViewerProps = {
  modelUrl: string;
  /** URL del siguiente modelo del carrusel; se precarga en idle. */
  preloadUrl?: string;
  /** Se dispara con `modelUrl` cuando esa escena terminó de cargar. */
  onModelReady: (url: string) => void;
  /** El usuario empezó a arrastrar el modelo: pausar el carrusel. */
  onInteractionStart: () => void;
  /** Pasaron RESUME_DELAY_MS desde que soltó: reanudar el carrusel. */
  onInteractionEnd: () => void;
};

export default function HeroModelViewer({
  modelUrl,
  preloadUrl,
  onModelReady,
  onInteractionStart,
  onInteractionEnd,
}: HeroModelViewerProps) {
  const [autoRotate, setAutoRotate] = useState(true);
  const resumeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  usePreloadOnIdle(preloadUrl);
  const handleModelReady = useCallback(
    () => onModelReady(modelUrl),
    [onModelReady, modelUrl],
  );

  useEffect(() => {
    return () => {
      if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
    };
  }, []);

  const handleStart = () => {
    if (resumeTimeout.current) {
      clearTimeout(resumeTimeout.current);
      resumeTimeout.current = null;
    }
    setAutoRotate(false);
    onInteractionStart();
  };

  const handleEnd = () => {
    if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
    resumeTimeout.current = setTimeout(() => {
      resumeTimeout.current = null;
      setAutoRotate(true);
      onInteractionEnd();
    }, RESUME_DELAY_MS);
  };

  return (
    <Canvas
      camera={{ position: [0, 0.3, 4.4], fov: 35 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      {/* Iluminación tipo estudio: key cálida + fill suave */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} color="#ffe3c0" />
      <directionalLight position={[-4, 2, -2]} intensity={0.4} />
      <Suspense fallback={null}>
        <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.2}>
          <Model url={modelUrl} onReady={handleModelReady} />
        </Float>
        <Environment preset="studio" />
        <Preload all />
      </Suspense>
      <ContactShadows
        position={[0, -1.35, 0]}
        opacity={0.32}
        scale={6.5}
        blur={2.8}
        far={2.6}
        color="#211E1B"
      />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        autoRotate={autoRotate}
        autoRotateSpeed={3.0}
        minPolarAngle={Math.PI / 2}
        maxPolarAngle={Math.PI / 2}
        onStart={handleStart}
        onEnd={handleEnd}
      />
    </Canvas>
  );
}
