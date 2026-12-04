"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { SPLASH_SEEN_KEY, SPLASH_SESSION_KEY } from "./splash-script";

type Mode = "full" | "short" | "reduced";

/** Début de l'ouverture, en ms depuis le premier affichage. */
const HOLD: Record<Mode, number> = { full: 1750, short: 450, reduced: 700 };
/** Au-delà, le secours CSS a déjà effacé le splash : le contrôleur se contente de conclure. */
const TOO_LATE: Record<Mode, number> = { full: 3700, short: 1300, reduced: 1300 };

/** Le logo statique, identique au logo construit : chaque lame en porte sa tranche pendant l'ouverture. */
const LOGO_FILE = "/marque/kaia-logo.svg";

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
 * Pilote l'ouverture du splash : les lames pivotent comme des brise-soleil, en partant du centre,
 * chacune emportant sa tranche du logo ; derrière, l'image du premier écran se pose.
 * Ne rend rien : le splash est rendu côté serveur.
 */
export function SplashController() {
  useEffect(() => {
    const html = document.documentElement;
    const mode = html.dataset.splash;
    if (!isMode(mode)) return;

    const root = document.querySelector<HTMLElement>("[data-splash-root]");
    const logo = root?.querySelector<HTMLElement>("[data-splash-logo]");
    const photo = root?.querySelector<HTMLElement>("[data-splash-photo]");
    const passer = root?.querySelector<HTMLButtonElement>("[data-splash-passer]");
    if (!root || !logo || !photo || !passer) return;

    const state: { exit: gsap.core.Timeline | null; finished: boolean; cancelled: boolean } = {
      exit: null,
      finished: false,
      cancelled: false,
    };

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

    // Le logo statique doit être prêt avant que les lames le portent.
    const logoImage = new Image();
    logoImage.src = LOGO_FILE;
    const logoReady = logoImage.decode().catch(() => undefined);

    const buildExit = () =>
      ctx.add(() => {
        if (mode === "reduced") {
          state.exit = gsap.timeline({ onComplete: finish }).to(root, { autoAlpha: 0, duration: 0.3, ease: "none" });
          return;
        }

        const lames = [...root.querySelectorAll<HTMLElement>("[data-splash-lame]")].filter((el) => el.getClientRects().length > 0);
        const ombres = lames.map((el) => el.querySelector<HTMLElement>("[data-splash-ombre]")).filter((el) => el !== null);
        const r = logo.getBoundingClientRect();
        for (const lame of lames) {
          const l = lame.getBoundingClientRect();
          gsap.set(lame, {
            backgroundImage: `url(${LOGO_FILE})`,
            backgroundSize: `${r.width}px ${r.height}px`,
            backgroundPosition: `${r.left - l.left}px ${r.top - l.top}px`,
          });
        }
        gsap.set(logo, { autoAlpha: 0 });
        gsap.set(photo, { scale: 1.12, transformOrigin: "50% 45%" });

        const stagger = { each: mode === "full" ? 0.05 : 0.035, from: "center" as const };
        const turn = mode === "full" ? 0.95 : 0.75;
        state.exit = gsap
          .timeline({ onComplete: finish })
          .to(passer, { autoAlpha: 0, duration: 0.2 }, 0)
          .to(lames, { rotationY: 84, duration: turn, ease: "power3.inOut", stagger }, 0)
          .to(ombres, { opacity: 1, duration: turn, ease: "power2.in", stagger }, 0)
          .to(photo, { scale: 1, duration: turn + 0.3, ease: "power2.out" }, 0)
          .to(lames, { autoAlpha: 0, duration: 0.25, ease: "power1.in" }, turn + 0.1);

        // La photo plein écran se pose dans le cadre arrondi du premier écran, au même cadrage.
        const cadre = document.querySelector<HTMLElement>("[data-hero-cadre]");
        if (cadre) {
          const c = cadre.getBoundingClientRect();
          const radius = getComputedStyle(cadre).borderTopLeftRadius;
          state.exit.to(
            photo,
            { top: c.top, left: c.left, width: c.width, height: c.height, borderRadius: radius, duration: 0.85, ease: "power3.inOut" },
            turn + 0.35,
          );
        }
      });

    const start = (): gsap.core.Timeline | null => {
      if (!state.exit && !state.cancelled) {
        html.dataset.splashSortie = "";
        buildExit();
      }
      return state.exit;
    };

    const startWhenReady = () => {
      void logoReady.then(() => start());
    };

    const skip = () => {
      if (state.finished) return;
      const running = state.exit;
      if (running) {
        running.timeScale(3);
        return;
      }
      void logoReady.then(() => start()?.timeScale(1.8));
    };

    // Pendant le splash, la page ne défile pas : on bloque le geste au lieu de masquer la barre de défilement
    // (overflow: hidden la ferait disparaître puis revenir, et la page bougerait d'autant).
    const block = (event: Event) => {
      if (!state.finished && event.cancelable) event.preventDefault();
    };
    const onWheel = (event: WheelEvent) => {
      block(event);
      skip();
    };
    const onKey = (event: KeyboardEvent) => {
      if (IGNORED_KEYS.has(event.key)) return;
      if (event.target === passer && (event.key === "Enter" || event.key === " ")) return;
      block(event);
      skip();
    };

    const timer = window.setTimeout(startWhenReady, Math.max(0, HOLD[mode] - elapsed));
    root.addEventListener("pointerdown", skip);
    passer.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", skip, { passive: true });
    window.addEventListener("touchmove", block, { passive: false });

    return () => {
      state.cancelled = true;
      window.clearTimeout(timer);
      root.removeEventListener("pointerdown", skip);
      passer.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", skip);
      window.removeEventListener("touchmove", block);
      ctx.revert();
      if (!state.finished) {
        delete html.dataset.splashCtrl;
        delete html.dataset.splashSortie;
      }
    };
  }, []);

  return null;
}
