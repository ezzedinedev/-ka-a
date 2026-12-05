import { Fragment, type CSSProperties } from "react";

/**
 * Un titre dont les mots montent un à un derrière leur ligne, au chargement (globals.css, « Mots »).
 * Le texte reste un texte continu pour les lecteurs d'écran et la recherche.
 * `delai` : attente avant le premier mot, en millisecondes.
 */
export function Mots({ texte, delai = 0 }: { texte: string; delai?: number }) {
  const mots = texte.split(" ");
  return (
    <>
      {mots.map((m, i) => (
        <Fragment key={i}>
          <span className="mots-mot">
            <span style={{ "--i": i, "--d": `${delai}ms` } as CSSProperties}>{m}</span>
          </span>
          {i < mots.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}
