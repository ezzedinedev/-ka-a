import type { Metadata } from "next";
import { Suspense } from "react";
import { PortailChantiers } from "@/features/chantiers/portail";
import { Attente } from "@/features/espace/ecran";

export const metadata: Metadata = { title: "Mes chantiers · KAÏA" };

export default function PageSuivi() {
  return (
    <Suspense fallback={<Attente lignes={3} libelle="Ouverture de votre suivi…" />}>
      <PortailChantiers />
    </Suspense>
  );
}
