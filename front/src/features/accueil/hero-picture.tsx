import Image from "next/image";
import villas from "../../../public/images/accueil/rendu-villas-jumelees.jpg";

/** L’image du premier écran reste en place pendant l’ouverture. */
export function HeroPicture({ preload = false, className = "" }: { preload?: boolean; className?: string }) {
  return (
    <Image
      src={villas}
      alt="Image de synthèse : deux villas contemporaines jumelées, façades ocre et beige, brise-soleil ajourés et balcon vitré."
      fill
      placeholder="blur"
      sizes="(min-width: 1024px) calc(56vw - 5.5rem), calc(100vw - 2.5rem)"
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      loading="eager"
      className={`object-cover object-[70%_55%] ${className}`}
    />
  );
}
