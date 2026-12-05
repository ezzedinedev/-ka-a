import type { CSSProperties, ReactNode } from "react";
import styles from "./cadre.module.css";

/**
 * Le cadre arrondi à encoches du premier écran, réutilisable : une image (ou tout autre contenu)
 * dont deux coins sont « mordus » par une encoche blanche qui porte un repère ou un bouton.
 * `fond` : couleur des encoches, celle de la surface sur laquelle le cadre est posé.
 * `revele` : l'image se découvre en entrant à l'écran (components/revelation), `delai` en ms.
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
}: {
  children: ReactNode;
  haut?: ReactNode;
  bas?: ReactNode;
  className?: string;
  fond?: string;
  rayon?: string;
  revele?: boolean;
  delai?: number;
}) {
  return (
    <div
      className={`${styles.zone} ${className ?? ""}`}
      style={{ "--r": rayon, "--fond": fond, "--d": `${delai}ms` } as CSSProperties}
      data-revele={revele ? "cadre" : undefined}
    >
      <div className={styles.cadre}>{children}</div>
      {haut && <div className={`${styles.encoche} ${styles.hautGauche}`}>{haut}</div>}
      {bas && <div className={`${styles.encoche} ${styles.basDroite}`}>{bas}</div>}
    </div>
  );
}
