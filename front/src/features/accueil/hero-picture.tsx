import Image from "next/image";
import perspective from "../../../public/projets/aerogare-fada-ngourma/perspective-crepuscule-entree.jpg";

/**
 * Image du premier écran. Le splash affiche exactement la même (mêmes sizes, même cadrage)
 * derrière ses lames : quand elles s'ouvrent, le passage du splash à la page ne se voit pas.
 */
export function HeroPicture({ preload = false, className = "" }: { preload?: boolean; className?: string }) {
  return (
    <Image
      src={perspective}
      alt="Aérogare de Fada N’Gourma au crépuscule, image de synthèse : toiture métallique en vague, sculptures et entrée éclairée côté ville."
      fill
      sizes="100vw"
      preload={preload}
      loading="eager"
      placeholder={preload ? "blur" : "empty"}
      className={`object-cover object-[64%_50%] md:object-[58%_45%] ${className}`}
    />
  );
}
