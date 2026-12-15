"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Le mouvement propre à « L'agence », posé par attribut sur la page rendue côté serveur :
 * - data-glisse="gauche" | "droite" : une ligne de très grand texte glisse dans ce sens pendant
 *   qu'elle traverse l'écran (les deux pays partent en sens contraires).
 * Le reste vient de FicheMotion (titres, phrases qui s'allument, filets, blocs qui se posent) et
 * de Defilement (parallaxe des cadres). En mode doux, rien ne bouge : aucun état de départ n'est
 * écrit et la page garde sa forme fixe, d'un écran par section.
 */
export function AgenceMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // L'ouverture, en quittant l'écran : la planche se resserre et s'éloigne, le titre remonte et s'efface.
      const ouverture = document.querySelector<HTMLElement>("[data-ouverture]");
      if (ouverture) {
        const sortie = { trigger: ouverture, start: "top top", end: "bottom top", scrub: 0.4 };
        gsap.to("[data-ouverture-planche]", { scale: 0.9, ease: "none", scrollTrigger: sortie });
        gsap.to("[data-ouverture-texte]", { yPercent: -14, opacity: 0, ease: "none", scrollTrigger: { ...sortie, end: "55% top" } });
      }

      gsap.utils.toArray<HTMLElement>("[data-glisse]").forEach((ligne) => {
        const sens = ligne.dataset.glisse === "droite" ? 1 : -1;
        gsap.fromTo(
          ligne,
          { xPercent: -10 * sens },
          { xPercent: 10 * sens, ease: "none", scrollTrigger: { trigger: ligne, start: "top bottom", end: "bottom top", scrub: 0.5 } },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
