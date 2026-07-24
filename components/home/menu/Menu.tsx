"use client";

import MenuCard from "./MenuCard";
import { menus } from "./menus";

export default function Menu() {
  return (
    /* `overflow-x-clip` es obligatorio: sin él, el desplazamiento lateral del
       reveal de las tarjetas genera scroll horizontal en toda la página. */
    <section
      id="menu"
      className="w-full overflow-x-clip bg-elladito-secondary px-6 py-20 lg:px-14 lg:py-28"
    >
      <div className="mx-auto w-full max-w-330">
        <h2 className="mb-12 text-center font-serif text-3xl text-elladito-text-main md:text-5xl lg:mb-16">
          ¡Algo rico, que debes probar!
        </h2>

        {/* El gap es el canal vertical que deja ver el crema del fondo. */}
        <div className="relative grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-16">
          {menus.map((categoria) => (
            <MenuCard key={categoria.slug} categoria={categoria} />
          ))}
        </div>
      </div>
    </section>
  );
}
