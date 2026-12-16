"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";

type Lien = { slug: string; className: string; children: ReactNode; "aria-label"?: string };

// Le cache de navigation de Next conserve le filtre et les vignettes de la page masquée.
// Seul le lien de départ doit retrouver sa position, y compris pour les deux accès à la vedette.
let depart: { slug: string; lien: WeakRef<HTMLAnchorElement>; haut: number; retour: boolean } | undefined;

export function LienFiche({ slug, ...props }: Lien) {
  const lien = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    const cible = lien.current;
    if (!cible || depart?.lien.deref() !== cible) return;
    if (depart.retour) {
      const boite = cible.getBoundingClientRect();
      const haut = Math.min(depart.haut, window.innerHeight - 64);
      window.scrollBy({ top: boite.top - Math.max(haut, 64 - boite.height), behavior: "instant" });
      cible.focus({ preventScroll: true });
    }
    depart = undefined;
  }, []);

  return (
    <Link
      {...props}
      href={`/projets/${slug}`}
      ref={lien}
      onNavigate={() => {
        const cible = lien.current;
        if (cible && typeof WeakRef !== "undefined") depart = { slug, lien: new WeakRef(cible), haut: cible.getBoundingClientRect().top, retour: false };
      }}
    />
  );
}

export function RetourCatalogue({ slug, ...props }: Lien) {
  const routeur = useRouter();
  return (
    <Link
      {...props}
      href="/projets"
      onNavigate={(evenement) => {
        if (depart?.slug !== slug || !depart.lien.deref()?.isConnected) return;
        evenement.preventDefault();
        depart.retour = true;
        routeur.push("/projets", { scroll: false });
      }}
    />
  );
}
