"use client";

import { useEffect, useState } from "react";
import styles from "./contact.module.css";

/** Copie une coordonnée (numéro, adresse) et le dit, à l'écran comme aux lecteurs d'écran. */
export function Copier({ valeur, nom }: { valeur: string; nom: string }) {
  const [etat, setEtat] = useState<"repos" | "copie" | "echec">("repos");

  useEffect(() => {
    if (etat === "repos") return;
    const t = setTimeout(() => setEtat("repos"), 2200);
    return () => clearTimeout(t);
  }, [etat]);

  async function copier() {
    try {
      await navigator.clipboard.writeText(valeur);
      setEtat("copie");
    } catch {
      setEtat("echec");
    }
  }

  return (
    <>
      <button type="button" className={styles.copier} onClick={copier} data-etat={etat} aria-label={`Copier ${nom}`}>
        <span className={styles.copierIcone} aria-hidden="true">
          {etat === "copie" ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5 10 17.5 19 7" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="8" y="8" width="12" height="12" rx="2.5" />
              <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
            </svg>
          )}
        </span>
        <span className={styles.copierTexte}>{etat === "copie" ? "Copié" : etat === "echec" ? "Copie impossible" : "Copier"}</span>
      </button>
      <span className="sr-only" role="status">
        {etat === "copie" ? `${nom} copié` : etat === "echec" ? "La copie a échoué" : ""}
      </span>
    </>
  );
}
