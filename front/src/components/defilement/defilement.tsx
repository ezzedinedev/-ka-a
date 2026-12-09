"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/*
 * Les effets liés au défilement, posés par attribut (GSAP ScrollTrigger, défilement lissé) :
 * - data-parallaxe (un Cadre avec `parallaxe`) : une variable --px va de -5 % à 5 % pendant que
 *   l'élément traverse l'écran ; l'image de son cadre la lit (cadre.module.css) ;
 * - data-recul="image" | "texte" : le premier écran recule quand on le quitte ;
 * - data-feuille : une section arrive comme une feuille qui s'élargit jusqu'aux bords.
 * Les éléments qui arrivent plus tard (contenus en flux) sont liés à leur arrivée. Rien en mode doux.
 * Monté une fois dans le gabarit racine ; tout est refait à chaque changement de page. La liaison
 * attend que la page soit reprise par React.
 */
export function Defilement() {
  const chemin = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lies = new Map<Element, gsap.core.Tween>();
    const bord = () => (innerWidth < 768 ? "0.75rem" : "2.5rem");

    const EFFETS: [string, (el: HTMLElement) => gsap.core.Tween][] = [
      [
        "[data-parallaxe]",
        (el) =>
          gsap.fromTo(
            el,
            { "--px": "-5%" },
            { "--px": "5%", ease: "none", immediateRender: false, scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } },
          ),
      ],
      // Le premier écran recule quand on le quitte : l'image se resserre, le texte s'efface en montant.
      [
        '[data-recul="image"]',
        (el) =>
          gsap.to(el, {
            scale: 0.92,
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: el.closest("section") ?? el, start: "top top", end: "bottom top", scrub: 0.4 },
          }),
      ],
      [
        '[data-recul="texte"]',
        (el) =>
          gsap.to(el, {
            y: -70,
            opacity: 0.4,
            ease: "none",
            scrollTrigger: { trigger: el.closest("section") ?? el, start: "top top", end: "bottom top", scrub: 0.4 },
          }),
      ],
      // Une section sombre arrive comme une feuille posée, qui s'élargit jusqu'aux bords.
      [
        "[data-feuille]",
        (el) =>
          gsap.fromTo(
            el,
            { clipPath: () => `inset(0rem ${bord()} 0rem ${bord()} round 2.5rem)` },
            {
              clipPath: "inset(0rem 0rem 0rem 0rem round 0rem)",
              ease: "none",
              immediateRender: false,
              scrollTrigger: { trigger: el, start: "top bottom", end: "top 15%", scrub: 0.4, invalidateOnRefresh: true },
            },
          ),
      ],
    ];

    const lier = () => {
      for (const [el, tween] of lies) {
        if (el.isConnected) continue;
        tween.scrollTrigger?.kill();
        tween.kill();
        lies.delete(el);
      }
      let ajout = false;
      for (const [selecteur, creer] of EFFETS) {
        document.querySelectorAll<HTMLElement>(selecteur).forEach((el) => {
          if (lies.has(el)) return;
          ajout = true;
          lies.set(el, creer(el));
        });
      }
      if (ajout) ScrollTrigger.refresh();
    };

    // Après l'hydratation : écrire un style sur un élément que React n'a pas encore repris fausserait
    // la comparaison. On attend la fin du chargement ; les effets n'écrivent rien avant leur zone.
    let attente = 0;
    const demarrer = () => (attente = window.setTimeout(lier, 300));
    if (document.readyState === "complete") demarrer();
    else addEventListener("load", demarrer, { once: true });
    const observateur = new MutationObserver(() => {
      clearTimeout(attente);
      attente = window.setTimeout(lier, 120);
    });
    observateur.observe(document.body, { childList: true, subtree: true });
    // Une section qui change de hauteur (version de repli remplacée, contenu en flux) déplace
    // toutes les zones de défilement qui suivent : on les recalcule.
    let hauteur = 0;
    let recalcul = 0;
    const taille = new ResizeObserver(() => {
      if (document.body.scrollHeight === hauteur) return;
      hauteur = document.body.scrollHeight;
      clearTimeout(recalcul);
      recalcul = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    taille.observe(document.body);

    return () => {
      clearTimeout(attente);
      clearTimeout(recalcul);
      removeEventListener("load", demarrer);
      observateur.disconnect();
      taille.disconnect();
      for (const tween of lies.values()) tween.revert();
      lies.clear();
    };
  }, [chemin]);

  return null;
}
