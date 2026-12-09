"use client";

import { useEffect } from "react";

/*
 * Les actions principales (« Parlons de votre projet », et tout élément marqué data-aimant) se
 * laissent attirer par la souris : quelques pixels, comme un aimant faible, puis reviennent en place.
 * Souris seulement, et jamais en mode doux. Monté une fois, dans le gabarit racine.
 */
const CIBLES = 'a[href^="/parlons-de-votre-projet"], [data-aimant]';
const PORTEE = 10;

export function Aimant() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let actif: HTMLElement | null = null;
    const relacher = (el: HTMLElement) => {
      el.style.transition = "translate 600ms var(--ease-kaia)";
      el.style.translate = "";
    };
    const bouger = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(CIBLES) ?? null;
      if (el !== actif) {
        if (actif) relacher(actif);
        actif = el;
      }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.transition = "translate 180ms ease-out";
      el.style.translate = `${(dx * PORTEE * 0.6).toFixed(1)}px ${(dy * PORTEE * 0.45).toFixed(1)}px`;
    };
    const sortir = () => {
      if (actif) relacher(actif);
      actif = null;
    };
    addEventListener("pointermove", bouger, { passive: true });
    document.documentElement.addEventListener("pointerleave", sortir);
    return () => {
      removeEventListener("pointermove", bouger);
      document.documentElement.removeEventListener("pointerleave", sortir);
    };
  }, []);
  return null;
}
