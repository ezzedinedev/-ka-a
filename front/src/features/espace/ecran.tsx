import Link from "next/link";
import type { ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/icones/interface";
import styles from "./ecran.module.css";

/** En-tête d'un écran de l'espace : le titre porte l'écran, la phrase dit ce qu'on y fait. */
export function EnteteEcran({ titre, children, actions }: { titre: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className={styles.entete}>
      <div>
        <h1>{titre}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}

/** État d'un écran ou d'une zone : vide, refusé, en échec. Une icône, un titre, une phrase, une issue. */
export function Etat({
  icone,
  titre,
  children,
  lien,
  action,
  alerte = false,
  compact = false,
  principal = false,
}: {
  icone: NomIcone;
  titre: string;
  children?: ReactNode;
  lien?: { libelle: string; href: string };
  action?: { libelle: string; surClic: () => void };
  alerte?: boolean;
  compact?: boolean;
  /** L'état occupe tout l'écran : son titre est le h1. */
  principal?: boolean;
}) {
  return (
    <div className={styles.etat} data-compact={compact || undefined} role={alerte ? "alert" : undefined}>
      <span className={styles.etatIcone}>
        <Icone nom={icone} taille={compact ? 20 : 24} />
      </span>
      <div>
        {compact ? <h3>{titre}</h3> : principal ? <h1>{titre}</h1> : <h2>{titre}</h2>}
        {children && <p>{children}</p>}
        {lien && (
          <Link href={lien.href} className={styles.bouton} data-variante="secondaire">
            <Icone nom="retour" taille={18} />
            {lien.libelle}
          </Link>
        )}
        {action && (
          <button type="button" className={styles.bouton} onClick={action.surClic}>
            {action.libelle}
          </button>
        )}
      </div>
    </div>
  );
}

/** Attente d'une liste : des lignes muettes plutôt qu'un texte qui saute. */
export function Attente({ lignes = 3, libelle }: { lignes?: number; libelle: string }) {
  return (
    <div className={styles.attente} role="status">
      <span className="sr-only">{libelle}</span>
      {Array.from({ length: lignes }, (_, n) => (
        <span key={n} />
      ))}
    </div>
  );
}

export { styles as ecran };
