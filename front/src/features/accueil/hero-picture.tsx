import Image from "next/image";
import villa from "../../../public/images/accueil/villa-tropicale.jpg";

/**
 * Image du premier écran. Le splash affiche exactement la même (mêmes sizes, même cadrage)
 * derrière ses lames : quand elles s'ouvrent, le passage du splash à la page ne se voit pas.
 */
export function HeroPicture({ preload = false, className = "" }: { preload?: boolean; className?: string }) {
  return (
    <Image
      src={villa}
      alt="Villa contemporaine aux volumes blancs, grandes baies vitrées, posée sur une pelouse au milieu des palmiers."
      fill
      sizes="100vw"
      preload={preload}
      loading="eager"
      placeholder={preload ? "blur" : "empty"}
      className={`object-cover object-[55%_60%] ${className}`}
    />
  );
}
