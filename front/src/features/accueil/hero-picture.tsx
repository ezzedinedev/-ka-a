import Image from "next/image";
import vueOiseau from "../../../public/projets/aerogare-fada-ngourma/vue-d-ensemble-oiseau.jpg";

/**
 * Image du premier écran. Le splash affiche exactement la même (mêmes sizes, même cadrage)
 * dans sa fenêtre : à la fin du zoom, le passage du splash à la page ne se voit pas.
 */
export function HeroPicture({ preload = false, className = "" }: { preload?: boolean; className?: string }) {
  return (
    <Image
      src={vueOiseau}
      alt="Aérogare de Fada N’Gourma vue du ciel, image de synthèse : grande toiture courbe en métal, esplanade et parvis côté ville."
      fill
      sizes="100vw"
      preload={preload}
      loading="eager"
      placeholder={preload ? "blur" : "empty"}
      className={`object-cover object-[58%_50%] md:object-[66%_50%] ${className}`}
    />
  );
}
