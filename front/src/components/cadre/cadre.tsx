import type { CSSProperties, ReactNode } from "react";
import styles from "./cadre.module.css";

/**
 * Le cadre arrondi à encoches du premier écran, réutilisable : une image (ou tout autre contenu)
 * dont deux coins sont « mordus » par une encoche blanche qui porte un repère ou un bouton.
 * `fond` : couleur des encoches, celle de la surface sur laquelle le cadre est posé.
 * `revele` : l'image se découvre en entrant à l'écran (components/revelation), `delai` en ms.
 *   Avant elle, le cadre montre un relevé (grille de plan, repères d'angle) ; une ligne de
 *   balayage accompagne la montée de l'image, comme le passage du plan au bâtiment de l'accueil.
 * `parallaxe` : l'image glisse un peu dans son cadre pendant le défilement (components/defilement).
 * `curseur` : libellé du curseur de survol (components/curseur), pour une image cliquable.
 *
 * Les calques du relevé sont des <span> : les règles d'apparition de globals.css visent les <div>.
 */
export function Cadre({
  children,
  haut,
  bas,
  className,
  fond = "#fff",
  rayon = "1.75rem",
  revele = false,
  delai = 0,
  parallaxe = false,
  curseur,
}: {
  children: ReactNode;
  haut?: ReactNode;
  bas?: ReactNode;
  className?: string;
  fond?: string;
  rayon?: string;
  revele?: boolean;
  delai?: number;
  parallaxe?: boolean;
  curseur?: string;
}) {
  return (
    <div
      className={`${styles.zone} ${className ?? ""}`}
      style={{ "--r": rayon, "--fond": fond, "--d": `${delai}ms` } as CSSProperties}
      data-revele={revele ? "cadre" : undefined}
      data-parallaxe={parallaxe ? "" : undefined}
      data-curseur={curseur}
    >
      <div className={styles.cadre}>{children}</div>
      {haut && <div className={`${styles.encoche} ${styles.hautGauche}`}>{haut}</div>}
      {bas && <div className={`${styles.encoche} ${styles.basDroite}`}>{bas}</div>}
      {revele && (
        <>
          <span className={styles.releve} aria-hidden="true" />
          <span className={styles.balayage} aria-hidden="true" />
        </>
      )}
    </div>
  );
}
