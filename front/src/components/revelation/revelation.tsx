"use client";

import { useEffect } from "react";

/*
 * Apparitions au défilement : chaque élément marqué data-revele reçoit data-vu la première fois
 * qu'il entre à l'écran, une seule fois. Les états de départ et les transitions sont dans
 * globals.css (« Apparitions »). Sans JavaScript, en mode doux, ou si ce composant ne s'est pas
 * monté au bout de trois secondes (script de layout.tsx), tout reste simplement visible.
 * Le placer une fois par page, avec une `key` qui change d'une page à l'autre.
 */
export function Revelation() {
  useEffect(() => {
    const racine = document.documentElement;
    const elements = document.querySelectorAll<HTMLElement>("[data-revele]:not([data-vu])");
    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          (entree.target as HTMLElement).dataset.vu = "";
          observateur.unobserve(entree.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    elements.forEach((el) => observateur.observe(el));
    racine.setAttribute("data-revele-pret", "");
    return () => observateur.disconnect();
  }, []);

  return null;
}
