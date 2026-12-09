"use client";

import { Batiment } from "@/components/pied-de-page/batiment";
import styles from "./formulaire.module.css";

export type Etape = { id: string; titre: string; manquantes: number; total: number };

/**
 * Où en est la demande : le bâtiment se construit à mesure que les réponses nécessaires arrivent
 * (fondations et premiers niveaux pour le projet, étages pour le besoin, toit et abords pour les
 * coordonnées) et s'allume à l'envoi. Les étapes mènent chacune à leur partie du formulaire.
 */
export function Avancement({ etapes, envoyee = false }: { etapes: Etape[]; envoyee?: boolean }) {
  const total = etapes.reduce((s, e) => s + e.total, 0);
  const donnees = etapes.reduce((s, e) => s + e.total - e.manquantes, 0);
  const part = total ? donnees / total : 0;
  // 78 : tout le bâtiment est monté ; au-delà, ses fenêtres s'allument (réservé à l'envoi).
  const avance = envoyee ? 100 : Math.round(part * 78);
  const courante = etapes.findIndex((e) => e.manquantes > 0);

  const aller = (id: string) => {
    const cible = document.getElementById(id);
    if (!cible) return;
    const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
    cible.scrollIntoView({ behavior: doux ? "auto" : "smooth", block: "start" });
    cible.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea")?.focus({ preventScroll: true });
  };

  return (
    <nav className={styles.avancement} aria-label="Avancement de la demande">
      <Batiment avance={avance} className={styles.maquette} />
      <div
        className={styles.jauge}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(part * 100)}
        aria-label="Réponses données"
      >
        <span style={{ transform: `scaleX(${part})` }} />
      </div>
      <p className={styles.jaugeTexte}>
        {envoyee
          ? "Demande envoyée"
          : courante === -1
            ? "Tout est prêt : vous pouvez envoyer."
            : `Étape ${courante + 1} sur ${etapes.length} : ${etapes[courante].titre}`}
      </p>
      <ol className={styles.etapes}>
        {etapes.map((e, i) => {
          const complete = e.manquantes === 0;
          return (
            <li key={e.id}>
              <button
                type="button"
                className={styles.etape}
                data-complete={complete || undefined}
                aria-current={i === courante ? "step" : undefined}
                onClick={() => aller(e.id)}
                disabled={envoyee}
              >
                <span className={styles.puce} aria-hidden="true">
                  {complete ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={styles.etapeTitre}>{e.titre}</span>
                <span className={styles.etapeEtat}>{complete ? "Complet" : `${e.manquantes} réponse${e.manquantes > 1 ? "s" : ""} à donner`}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
