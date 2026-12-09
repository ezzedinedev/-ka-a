"use client";

import { useEffect, useRef, type ReactNode } from "react";

/*
 * La pile des engagements : chaque carte figée recule un peu et s'assombrit à mesure que la
 * suivante vient la recouvrir. Le degré (0 à 1) est posé en --recul sur la carte ; le CSS fait le reste.
 * En mode doux, rien ne bouge : les cartes s'empilent simplement.
 */
export function Pile({ className, children }: { className?: string; children: ReactNode }) {
  const liste = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ul = liste.current;
    if (!ul || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cartes = [...ul.children] as HTMLElement[];
    let image = 0;
    const mesurer = () => {
      image = 0;
      cartes.forEach((carte, i) => {
        const suivante = cartes[i + 1];
        if (!suivante) return;
        const haut = carte.getBoundingClientRect();
        const ecart = suivante.getBoundingClientRect().top - haut.top;
        const recul = Math.min(1, Math.max(0, 1 - ecart / haut.height));
        carte.style.setProperty("--recul", recul.toFixed(3));
      });
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(mesurer);
    };
    mesurer();
    addEventListener("scroll", demander, { passive: true });
    addEventListener("resize", demander);
    return () => {
      removeEventListener("scroll", demander);
      removeEventListener("resize", demander);
      cancelAnimationFrame(image);
    };
  }, []);

  return (
    <ul ref={liste} className={className}>
      {children}
    </ul>
  );
}
