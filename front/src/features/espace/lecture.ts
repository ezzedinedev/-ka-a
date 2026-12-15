"use client";

import { useEffect, useState } from "react";
import { requeteSession } from "@/lib/api-session";

type Lecture<T> = { donnees?: T; erreur?: unknown };

/**
 * Lit une ressource de l'API pour un écran. `version` relance la lecture après une action ;
 * `null` en attendant la première réponse, puis les données ou l'erreur de la dernière lecture.
 */
export function useLecture<T>(url: string | null, version = 0): Lecture<T> | null {
  const [etat, definir] = useState<(Lecture<T> & { cle: string }) | null>(null);
  const cle = url + "#" + version;
  useEffect(() => {
    if (!url) return;
    const controle = new AbortController();
    requeteSession<T>(url, { signal: controle.signal })
      .then((donnees) => !controle.signal.aborted && definir({ cle, donnees }))
      .catch((erreur: unknown) => !controle.signal.aborted && definir({ cle, erreur }));
    return () => controle.abort();
  }, [url, cle]);
  // Une relance garde l'affichage précédent : pas de clignotement après une action.
  if (!etat) return null;
  if (etat.cle === cle || (etat.donnees !== undefined && etat.cle.split("#")[0] === url)) return etat;
  return null;
}
