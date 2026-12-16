"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

/*
 * Les effets d'ambiance (curseur, aimant des boutons, parallaxe et lissage du défilement) ne servent
 * qu'après l'affichage : chargés à part, ils ne pèsent plus sur l'hydratation ni sur l'apparition
 * de l'image principale. Rien ne s'affiche à leur place : la page est lisible sans eux.
 */
const Aimant = dynamic(() => import("@/components/aimant/aimant").then((m) => m.Aimant), { ssr: false });
const Curseur = dynamic(() => import("@/components/curseur/curseur").then((m) => m.Curseur), { ssr: false });
const Defilement = dynamic(() => import("@/components/defilement/defilement").then((m) => m.Defilement), { ssr: false });

function ecouter(changement: () => void) {
  const media = matchMedia(requete);
  media.addEventListener("change", changement);
  return () => media.removeEventListener("change", changement);
}
const requete = "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)";
export function EffetsDifferes() {
  const souris = useSyncExternalStore(
    ecouter,
    () => matchMedia(requete).matches,
    () => false,
  );
  if (!souris) return null;
  return (
    <>
      <Aimant />
      <Curseur />
      <Defilement />
    </>
  );
}
