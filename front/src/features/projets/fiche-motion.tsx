"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Le mouvement de la fiche projet, posé par attributs sur la page rendue côté serveur :
 * - data-titre : les mots du titre montent derrière leur ligne quand il entre à l'écran ;
 * - data-allume : le paragraphe d'ouverture du récit s'allume mot à mot au rythme du défilement ;
 * - data-fiche : la carte se découvre, ses lignes montent et leurs filets se tirent ;
 * - data-compte : un nombre se compte de zéro à sa valeur en entrant à l'écran ;
 * - data-pose : un bloc se pose en s'élargissant pendant qu'il arrive (défilement lié).
 * En mode doux, rien ne bouge et tout est lisible tel quel : aucun état de départ n'est écrit.
 */
export function FicheMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-titre]").forEach((titre) => {
        gsap.from(titre.querySelectorAll("[data-m]"), {
          yPercent: 115,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: titre, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-allume]").forEach((p) => {
        gsap.fromTo(
          p.querySelectorAll("[data-mot]"),
          { opacity: 0.16 },
          { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 48%", scrub: 0.4 } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-fiche]").forEach((carte) => {
        gsap
          .timeline({ scrollTrigger: { trigger: carte, start: "top 86%", once: true } })
          .from(carte, { clipPath: "inset(18% 0% 0% 0% round 2rem)", duration: 1.3, ease: "expo.out", clearProps: "clipPath" })
          .from(carte.querySelectorAll("[data-fait]"), { y: 28, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07 }, 0.15)
          .from(carte.querySelectorAll("[data-filet]"), { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.out", stagger: 0.07 }, 0.2);
      });

      gsap.utils.toArray<HTMLElement>("[data-compte]").forEach((el) => {
        const cible = Number(el.dataset.compte);
        const compte = { n: 0 };
        gsap.to(compte, {
          n: cible,
          duration: 1.4,
          ease: "expo.out",
          // Le titre entier sert de repère : le mot du nombre est encore décalé vers le bas à ce moment.
          scrollTrigger: { trigger: el.closest("[data-titre]") ?? el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(compte.n));
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-pose]").forEach((bloc) => {
        gsap.fromTo(
          bloc,
          { scale: 0.9, yPercent: 8 },
          { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: bloc, start: "top bottom", end: "top 55%", scrub: 0.5 } },
        );
      });
    });

    // Les images de la galerie et les polices décalent la page après coup : on recalcule.
    const recalcul = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      clearTimeout(recalcul);
      ctx.revert();
    };
  }, []);

  return null;
}
