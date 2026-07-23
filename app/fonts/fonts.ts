import { Prata, Archivo } from 'next/font/google';

/**
 * Prata — serif de una sola pesa (400). Usada en el H1 y los títulos
 * de sección para transmitir herencia / tradición.
 */
export const prata = Prata({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-elladito-serif',
  display: 'swap',
});

/**
 * Archivo — sans-serif variable (pesos 400–700). Usada en navegación,
 * eyebrow, cuerpo de texto y botones CTA.
 */
export const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-elladito-sans',
  display: 'swap',
});
