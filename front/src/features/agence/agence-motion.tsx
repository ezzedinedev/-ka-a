"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Le mouvement propre à « L'agence », posé par attribut sur la page rendue côté serveur :
 * - data-brise-soleil : les lames posées sur la photo de l'équipe pivotent une à une sur leur axe
 *   au chargement, jusqu'à se mettre de chant et laisser voir l'équipe ;
 * - data-pastille-image : une photo glissée dans une phrase s'ouvre comme une pastille, au
 *   rythme où la phrase s'allume ;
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
      // Le brise-soleil : les lames pivotent une à une sur leur axe jusqu'à se mettre de chant.
      const brise = document.querySelector<HTMLElement>("[data-brise-soleil]");
      if (brise) {
        // En perspective, une lame de chant laisse encore voir un filet : le brise-soleil s'efface à la fin.
        gsap
          .timeline({ delay: 0.35 })
          .fromTo(brise.children, { "--a": "0deg" }, { "--a": "-90deg", duration: 1.6, ease: "expo.inOut", stagger: 0.05 })
          .to(brise, { autoAlpha: 0, duration: 0.5 }, "-=0.6");
      }

      gsap.utils.toArray<HTMLElement>("[data-pastille-image]").forEach((pastille) => {
        gsap.fromTo(
          pastille,
          { width: 0, marginInline: 0 },
          {
            width: "2.3em",
            marginInline: "0.04em",
            ease: "none",
            scrollTrigger: { trigger: pastille.closest("p") ?? pastille, start: "top 85%", end: "top 30%", scrub: 0.5 },
          },
        );
      });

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
