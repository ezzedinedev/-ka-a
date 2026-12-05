"use client";

import { useEffect, useMemo } from "react";
import styles from "./formulaire.module.css";

export function taille(octets: number) {
  return octets < 1024 * 1024 ? `${Math.max(1, Math.round(octets / 1024))} Ko` : `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

/** Vignette d'une photo jointe (adresse locale libérée au retrait), ou pictogramme de document. */
function Apercu({ fichier }: { fichier: File }) {
  const image = fichier.type.startsWith("image/");
  const url = useMemo(() => (image ? URL.createObjectURL(fichier) : null), [fichier, image]);
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- aperçu local d'un fichier choisi, rien à optimiser
    return <img src={url} alt="" className={styles.vignette} />;
  }
  return (
    <span className={`${styles.vignette} ${styles.vignetteDoc}`} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h4" />
      </svg>
    </span>
  );
}

export function ListePieces({ pieces, retirer }: { pieces: File[]; retirer: (i: number) => void }) {
  if (pieces.length === 0) return null;
  const total = pieces.reduce((s, f) => s + f.size, 0);
  return (
    <div className={styles.piecesBloc}>
      <ul className={styles.pieces} aria-label="Documents ajoutés">
        {pieces.map((f, i) => (
          <li key={`${f.name}-${f.size}-${f.lastModified}`} className={styles.piece}>
            <Apercu fichier={f} />
            <span className={styles.pieceNom}>{f.name}</span>
            <span className={styles.pieceTaille}>{taille(f.size)}</span>
            <button type="button" className={styles.retirer} onClick={() => retirer(i)}>
              Retirer<span className="sr-only"> {f.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.piecesTotal}>
        {pieces.length} document{pieces.length > 1 ? "s" : ""}, {taille(total)} en tout
      </p>
    </div>
  );
}
