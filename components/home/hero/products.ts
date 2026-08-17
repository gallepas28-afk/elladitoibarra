export type HeroProduct = {
  image: string;
  alt: string;
  width: number;
  height: number;
  background: string;
  /** Ruta al modelo 3D (.glb). Si existe, el protagonista se muestra en 3D. */
  model?: string;
  /** Video del producto girando; protagoniza el Hero en la variante video. */
  video?: string;
  /** Variante vertical (9:16) del video, para el escenario móvil. */
  videoPortrait?: string;
};

/* Productos del carrusel del Hero — el activo protagoniza el círculo de marca. */
export const products: HeroProduct[] = [
 
  {
    image: "/home/hero/p_maracuya.png",
    alt: "Cono de maracuya",
    width: 413,
    height: 620,
    background: "bg-elladito-primary",
    model: "/home/hero/producto2.glb",
    video: "/videos/01_maracuya.mp4",
    videoPortrait: "/videos/01_maracuya.mp4",
  },
  
  {
    image: "/home/hero/p_fresa.png",
    alt: "Cono de fresa",
    width: 772,
    height: 811,
    background: "bg-elladito-secondary",
    model: "/home/hero/producto3.glb",
    video: "/videos/02_fresa.mp4",
    videoPortrait: "/videos/02_fresa.mp4",
  },
   {
    image: "/home/hero/producto4.png",
    alt: "Cono de fresa y vainilla",
    width: 436,
    height: 653,
    background: "bg-elladito-primary",
    model: "/home/hero/producto4.glb",
    video: "/videos/01_maracuya.mp4",
    videoPortrait: "/videos/01_maracuya.mp4",
  },
  {
    image: "/home/hero/producto5.png",
    alt: "Copa de chocolate y vainilla",
    width: 655,
    height: 982,
    background: "bg-elladito-secondary",
    model: "/home/hero/producto5.glb",
    video: "/videos/01_maracuya.mp4",
    videoPortrait: "/videos/01_maracuya.mp4",
  },
  {
    image: "/home/hero/producto1.png",
    alt: "Copa de cristal con sorbete de frutos rojos y barquillos",
    width: 450,
    height: 785,
    background: "bg-elladito-primary",
    model: "/home/hero/producto1.glb",
    video: "/videos/01_maracuya.mp4",
    videoPortrait: "/videos/01_maracuya.mp4",
  },
  {
    image: "/home/hero/producto6.png",
    alt: "Cono de frutilla y coco",
    width: 399,
    height: 598,
    background: "bg-elladito-secondary",
    model: "/home/hero/producto6.glb",
    video: "/videos/01_maracuya.mp4",
    videoPortrait: "/videos/01_maracuya.mp4",
  },
  {
    image: "/home/hero/producto7.png",
    alt: "Copa de cristal con mango y chocolate",
    width: 512,
    height: 768,
    background: "bg-elladito-primary",
    model: "/home/hero/producto7.glb",
    video: "/videos/01_maracuya.mp4",
    videoPortrait: "/videos/01_maracuya.mp4",
  },
];
