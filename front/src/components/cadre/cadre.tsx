import type { CSSProperties, ReactNode } from "react";
import styles from "./cadre.module.css";

/**
 * Le cadre arrondi à encoches du premier écran, réutilisable : une image (ou tout autre contenu)
 * dont deux coins sont « mordus » par une encoche blanche qui porte un repère ou un bouton.
 * `fond` : couleur des encoches, celle de la surface sur laquelle le cadre est posé.
 */
export function Cadre({
  children,
  haut,
  bas,
  className,
  fond = "#fff",
  rayon = "1.75rem",
}: {
  children: ReactNode;
  haut?: ReactNode;
  bas?: ReactNode;
  className?: string;
  fond?: string;
  rayon?: string;
}) {
  return (
    <div className={`${styles.zone} ${className ?? ""}`} style={{ "--r": rayon, "--fond": fond } as CSSProperties}>
      <div className={styles.cadre}>{children}</div>
      {haut && <div className={`${styles.encoche} ${styles.hautGauche}`}>{haut}</div>}
      {bas && <div className={`${styles.encoche} ${styles.basDroite}`}>{bas}</div>}
    </div>
  );
}
