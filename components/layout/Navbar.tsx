"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IoClose, IoMenu } from "react-icons/io5";

const links = [
  { label: "Inicio", href: "#hero" },
  { label: "Menú", href: "#menu" },
  { label: "Nosotros", href: "#about" },
  { label: "Contacto", href: "#contacto" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  /* En la vista de carta (/menu/*) el header viaja con el scroll: esa vista
     es oscura, tiene su propia navegación por chips y un navbar blanco fijo
     rompería la atmósfera. En el resto del sitio sigue sticky. */
  const enCarta = pathname === "/menu" || pathname.startsWith("/menu/");

  /* Cierra con Escape y bloquea el scroll del fondo mientras el panel
     está abierto, para que el gesto solo afecte al menú. */
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header
      className={`${
        enCarta ? "relative" : "sticky top-0"
      } z-50 h-24 w-full bg-elladito-main`}
    >
      <nav className="mx-auto flex h-full w-full max-w-330 items-center justify-between px-6 lg:px-14">
        <a href="#hero" aria-label="El Ladito de Ibarra — inicio">
          <Image
            src="/logo.avif"
            alt="El Ladito de Ibarra — Heladería · Cafetería"
            width={375}
            height={347}
            className="h-14 w-auto md:h-18"
            priority
          />
        </a>

        {/* Navegación de escritorio */}
        <div className="hidden items-center gap-11 lg:flex">
          {links.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className={`font-sans text-sm tracking-[0.06em] text-elladito-text-main transition-colors hover:text-elladito-primary ${
                index === 0 ? "font-semibold" : "font-medium"
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Disparador del menú en móvil */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={open}
          aria-controls="menu-movil"
          className="-mr-2 cursor-pointer p-2 text-elladito-text-main transition-colors hover:text-elladito-primary lg:hidden"
        >
          <IoMenu className="h-8 w-8" />
        </button>
      </nav>

      {/* Fondo atenuado */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-elladito-text-main/50 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Panel deslizante */}
      <div
        id="menu-movil"
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
        className={`fixed inset-y-0 right-0 z-50 flex w-[min(82vw,340px)] flex-col bg-elladito-text-main transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-24 items-center justify-end px-6">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
            className="-mr-2 cursor-pointer p-2 text-elladito-text-light transition-colors hover:text-elladito-primary"
          >
            <IoClose className="h-8 w-8" />
          </button>
        </div>

        <nav className="flex flex-col px-6">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-elladito-text-light/12 py-5 font-serif text-3xl text-elladito-text-light transition-colors hover:text-elladito-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <p className="mt-auto px-6 pb-8 font-sans text-[11px] uppercase tracking-[0.2em] text-elladito-text-light/50">
          Ibarra · Ecuador · desde 1896
        </p>
      </div>
    </header>
  );
}
