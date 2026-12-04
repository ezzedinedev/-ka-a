"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { HOUSE_WINDOW } from "./logo-svg";
import { SPLASH_SEEN_KEY, SPLASH_SESSION_KEY } from "./splash-script";

type Mode = "full" | "short" | "reduced";

/** Début de la sortie, en ms depuis le premier affichage. */
const HOLD: Record<Mode, number> = { full: 2650, short: 450, reduced: 700 };
/** Au-delà, le secours CSS a déjà effacé le splash : le contrôleur se contente de conclure. */
const TOO_LATE: Record<Mode, number> = { full: 4300, short: 1300, reduced: 1300 };

/** Partie rectangulaire de la fenêtre (sous le toit), en % du cadre du logo : c'est elle qui doit couvrir l'écran. */
const RECT = { x0: HOUSE_WINDOW[3][0], x1: HOUSE_WINDOW[2][0], y0: HOUSE_WINDOW[1][1], y1: HOUSE_WINDOW[2][1] };

/** Ce qui s'efface avant le zoom : seule la maison reste, elle devient le cadre. */
const FADE_SELECTOR = '[data-sp="trait"],[data-sp="lettre"],[data-sp="oiseau"],[data-sp="tige"],[data-sp="feuille"]';

const IGNORED_KEYS = new Set(["Tab", "Shift", "Control", "Alt", "Meta", "CapsLock"]);

declare global {
  interface Window {
    __kaiaSplashT0?: number;
  }
}

function isMode(value: string | undefined): value is Mode {
  return value === "full" || value === "short" || value === "reduced";
}

/**
 * Pilote la sortie du splash : la maison devient une fenêtre sur l'image du premier écran,
 * puis l'on entre dedans (zoom centré sur la fenêtre, transformations GPU).
 * Ne rend rien : le splash est rendu côté serveur.
 */
export function SplashController() {
  useEffect(() => {
    const html = document.documentElement;
    const mode = html.dataset.splash;
    if (!isMode(mode)) return;

    const root = document.querySelector<HTMLElement>("[data-splash-root]");
    const logo = root?.querySelector<HTMLElement>("[data-splash-logo]");
    const fenetre = root?.querySelector<HTMLElement>("[data-splash-fenetre]");
    const passer = root?.querySelector<HTMLButtonElement>("[data-splash-passer]");
    if (!root || !logo || !fenetre || !passer) return;

    const state: { exit: gsap.core.Timeline | null; finished: boolean } = { exit: null, finished: false };

    const finish = () => {
      if (state.finished) return;
      state.finished = true;
      const hadFocus = root.contains(document.activeElement);
      try {
        sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
        localStorage.setItem(SPLASH_SEEN_KEY, "1");
      } catch {
        // stockage indisponible : le splash reviendra, rien de grave
      }
      html.dataset.splash = "done";
      delete html.dataset.splashCtrl;
      delete html.dataset.splashSortie;
      if (hadFocus) document.getElementById("contenu")?.focus({ preventScroll: true });
    };

    const elapsed = performance.now() - (window.__kaiaSplashT0 ?? 0);
    if (elapsed > TOO_LATE[mode]) {
      finish();
      return;
    }

    html.dataset.splashCtrl = "";
    window.scrollTo(0, 0);
    const ctx = gsap.context(() => {}, root);

    const buildExit = () =>
      ctx.add(() => {
        if (mode === "reduced") {
          state.exit = gsap.timeline({ onComplete: finish }).to(root, { autoAlpha: 0, duration: 0.3, ease: "none" });
          return;
        }

        const r = logo.getBoundingClientRect();
        const vw = root.clientWidth;
        const vh = window.innerHeight;
        const at = (x: number, y: number): [number, number] => [r.left + (x / 100) * r.width, r.top + (y / 100) * r.height];
        const points = HOUSE_WINDOW.map(([x, y]) => at(x, y));
        const [x0, y0] = at(RECT.x0, RECT.y0);
        const [x1, y1] = at(RECT.x1, RECT.y1);
        const ox = (x0 + x1) / 2;
        const oy = (y0 + y1) / 2;
        // À la fin, le rectangle de la fenêtre est centré et déborde de l'écran : l'image le remplit.
        const scaleEnd = Math.max(vw / (x1 - x0), vh / (y1 - y0)) * 1.08;
        const zoom = { t: 0 };

        const apply = () => {
          const s = scaleEnd ** zoom.t; // exponentiel : vitesse de zoom perçue constante
          const dx = (vw / 2 - ox) * zoom.t;
          const dy = (vh / 2 - oy) * zoom.t;
          const polygon = points.map(([x, y]) => `${ox + dx + (x - ox) * s}px ${oy + dy + (y - oy) * s}px`).join(",");
          gsap.set(logo, { x: dx, y: dy, scale: s });
          gsap.set(fenetre, { clipPath: `polygon(${polygon})` });
        };

        gsap.set(logo, { transformOrigin: `${ox - r.left}px ${oy - r.top}px`, willChange: "transform" });
        apply();

        state.exit = gsap
          .timeline({ onComplete: finish })
          .to(passer, { autoAlpha: 0, duration: 0.2 }, 0)
          .to(logo.querySelectorAll(FADE_SELECTOR), { opacity: 0, duration: 0.35, ease: "power1.out", stagger: { amount: 0.12 } }, 0)
          .to(fenetre, { opacity: 1, duration: 0.45, ease: "power1.inOut" }, 0.1)
          .to(zoom, { t: 1, duration: mode === "full" ? 1.05 : 0.9, ease: "power3.inOut", onUpdate: apply }, 0.42);
      });

    const start = (): gsap.core.Timeline | null => {
      if (!state.exit) {
        html.dataset.splashSortie = "";
        buildExit();
      }
      return state.exit;
    };

    const skip = () => {
      if (state.finished) return;
      const running = state.exit;
      if (running) {
        running.timeScale(3);
        return;
      }
      start()?.timeScale(1.7);
    };

    const onKey = (event: KeyboardEvent) => {
      if (!IGNORED_KEYS.has(event.key)) skip();
    };

    const timer = window.setTimeout(() => start(), Math.max(0, HOLD[mode] - elapsed));
    root.addEventListener("pointerdown", skip);
    passer.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchstart", skip, { passive: true });

    return () => {
      window.clearTimeout(timer);
      root.removeEventListener("pointerdown", skip);
      passer.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchstart", skip);
      ctx.revert();
      if (!state.finished) {
        delete html.dataset.splashCtrl;
        delete html.dataset.splashSortie;
      }
    };
  }, []);

  return null;
}
