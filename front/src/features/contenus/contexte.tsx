"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import { coordonnees, etapes, expertises, type Publications } from "./fusion";

/**
 * Les contenus publiés, pour les composants du navigateur (formulaires, planches animées).
 * La mise en page racine lit les publications une fois et les confie à ce contexte ; seuls les
 * textes y passent, les images restent dans le code. Sans fournisseur, les textes d'origine.
 */
const Contexte = createContext<Publications>({});

export function FournisseurContenus({ publications, children }: { publications: Publications; children: ReactNode }) {
  return <Contexte.Provider value={publications}>{children}</Contexte.Provider>;
}

export function useCoordonnees() {
  const publications = useContext(Contexte);
  return useMemo(() => coordonnees(publications), [publications]);
}

export function useExpertises() {
  const publications = useContext(Contexte);
  return useMemo(() => expertises(publications), [publications]);
}

export function useEtapes() {
  const publications = useContext(Contexte);
  return useMemo(() => etapes(publications), [publications]);
}
