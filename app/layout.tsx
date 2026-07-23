import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import { prata, archivo } from "./fonts/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "El Ladito Ibarra — El auténtico Helado de Paila",
  description:
    "Heladería artesanal en Ibarra. El auténtico helado de paila, elaborado como manda la tradición.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body
        className={`bg-elladito-main text-elladito-text-main font-sans antialiased custom-scrollbar ${archivo.variable} ${prata.variable}`}
      >
        <Navbar />
        {children}
      </body>
    </html>
  );
}
