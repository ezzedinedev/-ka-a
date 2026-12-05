"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { Formulaire } from "./formulaire";
import { PAYS, PRESTATIONS, PROFILS, choisir } from "./options";

/**
 * Le formulaire prérempli depuis l'adresse : ?profil=…&prestation=…&pays=… (phrase de l'accueil,
 * bouton « Vous êtes », pages d'expertise). Une valeur inconnue est ignorée.
 */
export function FormulaireDepuisAdresse({ entete }: { entete: ReactNode }) {
  const q = useSearchParams();
  return (
    <Formulaire
      entete={entete}
      prerempli={{
        profil: choisir(PROFILS, q.get("profil")),
        prestation: choisir(PRESTATIONS, q.get("prestation")),
        pays: choisir(PAYS, q.get("pays")),
      }}
    />
  );
}
