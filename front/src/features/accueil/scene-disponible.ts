import { useSyncExternalStore } from "react";

const preference = () => matchMedia("(prefers-reduced-motion: reduce)");
function ecouter(signaler: () => void) {
  const media = preference();
  media.addEventListener("change", signaler);
  return () => media.removeEventListener("change", signaler);
}

/** Ne pas initialiser le GPU au chargement pour des scènes situées en bas de page. */
export function useSceneDisponible() {
  return useSyncExternalStore(
    ecouter,
    () => !preference().matches && "WebGL2RenderingContext" in window,
    () => false,
  );
}

export function preparerToile(toile: HTMLCanvasElement) {
  try {
    return !!toile.getContext("webgl2", { antialias: true, powerPreference: "high-performance" });
  } catch {
    return false;
  }
}
