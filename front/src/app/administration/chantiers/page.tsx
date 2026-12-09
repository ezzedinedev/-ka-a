import type { Metadata } from "next";
import { Suspense } from "react";
import { AdministrationChantiers } from "@/features/chantiers/administration";
import { Attente } from "@/features/espace/ecran";

export const metadata: Metadata = { title: "Chantiers · KAÏA" };

export default function PageChantiers() {
  return (
    <Suspense fallback={<Attente lignes={4} libelle="Ouverture du suivi des chantiers…" />}>
      <AdministrationChantiers />
    </Suspense>
  );
}
