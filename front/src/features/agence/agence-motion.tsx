"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Le mouvement propre à « L'agence », posé par attribut sur la page rendue côté serveur :
 * - data-ouverture : la section s'allonge (data-actif), sa scène reste à l'écran et le cadre à
 *   encoches s'ouvre jusqu'aux bords pendant qu'on descend ; la photo se pose, le titre monte ;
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
      const ouverture = document.querySelector<HTMLElement>("[data-ouverture]");
      const cadre = ouverture?.querySelector<HTMLElement>("[style*='--r']");
      if (ouverture && cadre) {
        ouverture.dataset.actif = "";
        const encoches = Array.from(cadre.children).slice(1) as HTMLElement[];
        const photo = ouverture.querySelector("[data-ouverture-photo]");
        const texte = ouverture.querySelector("[data-ouverture-texte]");
        gsap
          .timeline({
            scrollTrigger: { trigger: ouverture, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
            defaults: { ease: "none" },
          })
          .to(cadre, { top: 0, left: 0, right: 0, bottom: 0, "--r": "0rem", duration: 1 }, 0)
          .to(encoches, { autoAlpha: 0, duration: 0.35 }, 0)
          .fromTo(photo, { scale: 1.12 }, { scale: 1, duration: 1, immediateRender: false }, 0)
          .to(texte, { yPercent: -18, duration: 1 }, 0);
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

      ScrollTrigger.refresh();
      return () => {
        if (ouverture) delete ouverture.dataset.actif;
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
