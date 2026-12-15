import Image from "next/image";
import villas from "../../../public/images/accueil/rendu-villas-jumelees.jpg";

/**
 * Image du premier écran. Le splash affiche exactement la même (mêmes sizes, même cadrage)
 * derrière ses lames : quand elles s'ouvrent, le passage du splash à la page ne se voit pas.
 */
export function HeroPicture({ preload = false, className = "" }: { preload?: boolean; className?: string }) {
  return (
    <Image
      src={villas}
      alt="Image de synthèse : deux villas contemporaines jumelées, façades ocre et beige, brise-soleil ajourés et balcon vitré."
      fill
      sizes="100vw"
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      loading="eager"
      placeholder={preload ? "blur" : "empty"}
      className={`object-cover object-[70%_55%] ${className}`}
    />
  );
}
