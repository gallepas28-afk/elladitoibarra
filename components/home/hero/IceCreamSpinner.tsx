import { IoIceCream } from "react-icons/io5";

/* Spinner de carga: anillo giratorio con un icono de helado al centro. */
export default function IceCreamSpinner() {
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
