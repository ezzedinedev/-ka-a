import type { Metadata } from "next";
import { Suspense } from "react";
import { Attente, EnteteEcran } from "@/features/espace/ecran";
import { Reception } from "@/features/reception/reception";

export const metadata: Metadata = { title: "Réception · KAÏA" };

export default function PageReception() {
  return (
    <>
      <EnteteEcran titre="Réception">Les demandes de prestation et les messages envoyés depuis le site, à lire et à traiter.</EnteteEcran>
      <Suspense fallback={<Attente lignes={4} libelle="Ouverture de la réception…" />}>
        <Reception />
      </Suspense>
    </>
  );
}
