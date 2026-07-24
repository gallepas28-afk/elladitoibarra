"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  Center,
  Environment,
  Float,
  PerspectiveCamera,
  Preload,
  useGLTF,
} from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import { Box3, Group, Vector3 } from "three";

const MODELO = "/home/menus/paila_menus.glb";
/** Radianes por segundo. */
const VELOCIDAD_ROTACION = 0.35;

function Paila() {
  const grupo = useRef<Group>(null);
  const { scene } = useGLTF(MODELO);

  /* Los .glb vienen en escalas arbitrarias: se normaliza a un tamaño uniforme
     igual que en el Hero. */
  const escala = useMemo(() => {
    const tamano = new Box3().setFromObject(scene).getSize(new Vector3());
    return 2.3 / (Math.max(tamano.x, tamano.y, tamano.z) || 1);
  }, [scene]);

  useFrame((_, delta) => {
    if (grupo.current) grupo.current.rotation.y += VELOCIDAD_ROTACION * delta;
  });

  /* El grupo que rota va POR FUERA de <Center>: así <Center> mide y centra el
     modelo quieto una sola vez, y la rotación ocurre alrededor de ese centro
     ya calculado. Al revés, el modelo bambolearía al girar. */
  return (
    <group ref={grupo}>
      <Center>
        <primitive object={scene} scale={escala} />
      </Center>
    </group>
  );
}

export default function PailaModelViewer() {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      /* @react-three/fiber pone `pointer-events: auto` en su propio div
         contenedor por defecto (para no bloquear a un `eventSource` externo),
         lo que pisa el `pointer-events-none` del wrapper de Menu.tsx: sin este
         override, el hueco donde la paila se superpone a las tarjetas sí
         capturaba el puntero y le robaba el hover a la tarjeta de abajo. */
      style={{ pointerEvents: "none" }}
    >
      {/* Vista cenital: la cámara mira casi derecho hacia abajo, con una
          leve inclinación para que las asas y el borde interior se lean
          en perspectiva (no una elipse plana). `makeDefault` la registra
          como la cámara activa del Canvas — sustituye a la prop `camera`
          de arriba porque necesitamos `lookAt`, que esa prop no admite. */}
      <PerspectiveCamera
        makeDefault
        position={[0, 4.3, 1.35]}
        fov={35}
        onUpdate={(camara) => camara.lookAt(0, 0, 0)}
      />
      {/* Mismo esquema de luces que el Hero: key cálida + fill suave. */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} color="#ffe3c0" />
      <directionalLight position={[-4, 2, -2]} intensity={0.4} />
      <Suspense fallback={null}>
        <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.2}>
          <Paila />
        </Float>
        {/* Mismo preset que el Hero: para entonces el HDR ya está cacheado. */}
        <Environment preset="studio" />
        <Preload all />
      </Suspense>
    </Canvas>
  );
}
