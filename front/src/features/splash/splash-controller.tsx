"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { RETARD_MAX, SPLASH_SEEN_KEY, SPLASH_SESSION_KEY } from "./splash-script";

declare global {
  interface Window {
    __kaiaSplashT0?: number;
    __kaiaAttente?: AbortController;
  }
}

/** La feuille de dessin se retire et le logo rejoint sa place dans la navigation. */
export function SplashController() {
  useEffect(() => {
    const html = document.documentElement;
    window.__kaiaAttente?.abort();
    delete window.__kaiaAttente;
    const mode = html.dataset.splash;
    if (mode !== "full" && mode !== "short" && mode !== "reduced") return;
    const root = document.querySelector<HTMLElement>("[data-splash-root]");
    const logo = root?.querySelector<HTMLElement>("[data-splash-logo]");
    const feuille = root?.querySelector<HTMLElement>("[data-feuille-ouverture]");
    const marque = document.querySelector<HTMLElement>("[data-logo-site] img");
    if (!root || !logo || !feuille || !marque) return;
    const complet = mode === "full";
    const delai = complet ? 1140 : 230;
    const temps = performance.now() - (window.__kaiaSplashT0 ?? 0);
    const mouvement = matchMedia("(prefers-reduced-motion: reduce)");
    const ecoutes = new AbortController();
    const ctx = gsap.context(() => {}, root);
    let fini = false;
    let depart = 0,
      secours = 0;
    const terminer = () => {
      if (fini) return;
      fini = true;
      ecoutes.abort();
      clearTimeout(depart);
      clearTimeout(secours);
      ctx.revert();
      const actif = root.contains(document.activeElement);
      html.dataset.splash = "done";
      delete html.dataset.splashCtrl;
      delete html.dataset.splashSortie;
      try {
        sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
        localStorage.setItem(SPLASH_SEEN_KEY, "1");
      } catch {
        /* Stockage indisponible. */
      }
      if (actif) document.getElementById("contenu")?.focus({ preventScroll: true });
    };
    // React peut démarrer tard sur un réseau lent : la sortie joue quand même, sauf au-delà de
    // RETARD_MAX, où le script en ligne a déjà retiré le splash.
    if (mode === "reduced" || mouvement.matches || location.hash || scrollY > 0 || temps > RETARD_MAX) {
      terminer();
      return;
    }
    html.dataset.splashCtrl = "";
    const options = { passive: true, signal: ecoutes.signal };
    // Aucun geste n’est annulé, la page reste accessible pendant toute l’ouverture.
    for (const nom of ["wheel", "touchstart", "keydown", "scroll", "resize", "pagehide"]) window.addEventListener(nom, terminer, options);
    root.addEventListener("click", terminer, options);
    mouvement.addEventListener("change", terminer, options);
    secours = window.setTimeout(terminer, Math.max(0, delai - temps) + 880);
    depart = window.setTimeout(
      () =>
        ctx.add(() => {
          html.dataset.splashSortie = "";
          const a = logo.getBoundingClientRect(),
            b = marque.getBoundingClientRect();
          const duree = complet ? 0.67 : 0.4;
          gsap
            .timeline({ onComplete: terminer, defaults: { ease: "power3.inOut" } })
            .to("[data-splash-passer]", { autoAlpha: 0, duration: 0.12 }, 0)
            .to(feuille, { clipPath: "inset(0% 100% 0% 0%)", duration: duree }, 0)
            .to(logo, { x: b.left - a.left, y: b.top - a.top, scale: b.width / a.width, transformOrigin: "0 0", duration: duree }, 0);
        }),
      Math.max(0, delai - temps),
    );
    return () => {
      clearTimeout(depart);
      clearTimeout(secours);
      ecoutes.abort();
      ctx.revert();
      delete html.dataset.splashCtrl;
      delete html.dataset.splashSortie;
    };
  }, []);
  return null;
}
