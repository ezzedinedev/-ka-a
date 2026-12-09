"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Le mouvement propre à « L'agence », posé par attribut sur la page rendue côté serveur :
 * - data-glisse="gauche" | "droite" : une ligne de très grand texte glisse dans ce sens pendant
 *   qu'elle traverse l'écran (les deux pays partent en sens contraires).
 * Le reste vient de FicheMotion (titres, paragraphes qui s'allument, filets, blocs qui se posent)
 * et de Defilement (premier écran qui recule, parallaxe des cadres). Rien en mode doux.
 */
export function AgenceMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-glisse]").forEach((ligne) => {
        const sens = ligne.dataset.glisse === "droite" ? 1 : -1;
        gsap.fromTo(
          ligne,
          { xPercent: -10 * sens },
          { xPercent: 10 * sens, ease: "none", scrollTrigger: { trigger: ligne, start: "top bottom", end: "bottom top", scrub: 0.5 } },
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return null;
}
