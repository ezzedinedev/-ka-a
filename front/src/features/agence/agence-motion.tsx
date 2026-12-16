"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * L’ouverture de la page Agence accompagne les premiers défilements.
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
    });

    return () => mm.revert();
  }, []);

  return null;
}
