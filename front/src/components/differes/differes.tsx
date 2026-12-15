"use client";

import dynamic from "next/dynamic";

/*
 * Les effets d'ambiance (curseur, aimant des boutons, parallaxe et lissage du défilement) ne servent
 * qu'après l'affichage : chargés à part, ils ne pèsent plus sur l'hydratation ni sur l'apparition
 * de l'image principale. Rien ne s'affiche à leur place : la page est lisible sans eux.
 */
const Aimant = dynamic(() => import("@/components/aimant/aimant").then((m) => m.Aimant), { ssr: false });
const Curseur = dynamic(() => import("@/components/curseur/curseur").then((m) => m.Curseur), { ssr: false });
const Defilement = dynamic(() => import("@/components/defilement/defilement").then((m) => m.Defilement), { ssr: false });

export function EffetsDifferes() {
  return (
    <>
      <Aimant />
      <Curseur />
      <Defilement />
    </>
  );
}
