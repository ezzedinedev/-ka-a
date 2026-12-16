"use client";
import { useEffect } from "react";

/** Les entrées s'exécutent une seule fois, au moment où le visiteur atteint le sujet.
 * Les styles de base restent lisibles pendant le chargement et sans animation.
 */
export function FicheMotion() {
  useEffect(() => {
    const doux = matchMedia("(prefers-reduced-motion: reduce)");
    if (doux.matches) return;
    const animations = new Set<Animation>();
    const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
    function animer(el: Element, depuis: Keyframe, retard = 0) {
      const animation = el.animate([depuis, {}], { duration: 470, delay: retard, easing: ease, fill: "backwards" });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    }
    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          const bloc = entree.target;
          observateur.unobserve(bloc);
          if (doux.matches || entree.boundingClientRect.top < 0) continue;
          if (bloc.hasAttribute("data-titre")) {
            bloc.querySelectorAll("[data-m]").forEach((m, i) => animer(m, { translate: "0 88%" }, Math.min(i, 9) * 38));
          } else if (bloc.hasAttribute("data-fiche")) {
            bloc.querySelectorAll("[data-fait]").forEach((fait, i) => animer(fait, { opacity: 0, translate: "0 12px" }, i * 35));
            bloc.querySelectorAll("[data-filet]").forEach((filet, i) => animer(filet, { scale: "0 1", transformOrigin: "left" }, i * 35));
          } else {
            animer(bloc, { scale: ".97", translate: "0 10px" });
          }
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    document.querySelectorAll("main [data-titre],main [data-fiche],main [data-pose]").forEach((b) => observateur.observe(b));
    const arreter = () => {
      observateur.disconnect();
      animations.forEach((a) => a.cancel());
      animations.clear();
    };
    doux.addEventListener("change", arreter);
    return () => {
      doux.removeEventListener("change", arreter);
      arreter();
    };
  }, []);
  return null;
}
