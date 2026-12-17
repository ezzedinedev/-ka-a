"use client";

import Image from "next/image";
import { LienFiche } from "./navigation-projet";
import { PhotoProjet } from "./photo-projet";
import { useState, type CSSProperties } from "react";
import type { Vue } from "./projets-data";
import styles from "./planche.module.css";

function Fleche() {
  return (
    <svg width="22" height="22" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * La planche d'un projet : la vue en grand dans un cadre à encoches (titre dans l'encoche du
 * bas, lien vers la fiche dans le coin), et ses vues en vignettes. Survoler, viser au clavier ou
 * toucher une vignette la projette dans le cadre : la nouvelle vue glisse par-dessus l'ancienne.
 * Une vue n'est chargée que la première fois qu'on la demande. Sans JavaScript, la vue de
 * couverture reste affichée et les vignettes se lisent comme une liste d'images.
 */
export function Planche({
  vues,
  couverture,
  titre,
  idTitre,
  slug,
  etiquette,
}: {
  vues: readonly Vue[];
  couverture: number;
  titre: string;
  idTitre: string;
  slug: string;
  etiquette?: string;
}) {
  const [active, setActive] = useState(couverture);
  const [precedente, setPrecedente] = useState<number | null>(null);
  const [chargees, setChargees] = useState<ReadonlySet<number>>(() => new Set([couverture]));

  const choisir = (i: number) => {
    if (i === active) return;
    setPrecedente(active);
    setActive(i);
    setChargees((avant) => (avant.has(i) ? avant : new Set(avant).add(i)));
  };

  return (
    <div className={styles.planche}>
      {/* En tête de page : l'image paraît d'emblée, sans attendre le révélateur (affichage principal). */}
      <PhotoProjet slug={slug}>
        <div className={styles.scene}>
          <div className={styles.image}>
            {vues.map((v, i) =>
              chargees.has(i) ? (
                <Image
                  key={`${i}-${v.nom}`}
                  src={v.image}
                  alt={i === active ? v.alt : ""}
                  aria-hidden={i === active ? undefined : true}
                  fill
                  placeholder="blur"
                  priority={i === couverture}
                  fetchPriority={i === couverture ? "high" : undefined}
                  sizes="(min-width: 1024px) 94vw, 100vw"
                  className={styles.calque}
                  data-actif={i === active || undefined}
                  data-precedent={i === precedente || undefined}
                  data-anime={precedente !== null || undefined}
                />
              ) : null,
            )}
          </div>
          <span className={styles.synthese}>Image de synthèse</span>
          <div className={styles.cartel}>
            <h2 id={idTitre} className={styles.titre}>
              {titre}
            </h2>
            <p className={styles.vue} aria-live="polite">
              <span className={styles.vueNumero}>
                {String(active + 1).padStart(2, "0")} / {String(vues.length).padStart(2, "0")}
              </span>
              {vues[active].nom}
            </p>
          </div>
          <div className={styles.coin}>
            <LienFiche slug={slug} className={styles.rond} aria-label={`Voir la fiche du projet : ${titre}`}>
              <Fleche />
            </LienFiche>
          </div>
        </div>
      </PhotoProjet>
      <div className={styles.bande}>
        {etiquette && <p className={styles.etiquette}>{etiquette}</p>}
        <ol className={styles.vignettes} data-revele="liste" aria-label={`Les ${vues.length} vues du projet`}>
          {vues.map((v, i) => (
            <li key={`${i}-${v.nom}`} style={{ "--i": i } as CSSProperties}>
              <button
                type="button"
                className={styles.vignette}
                aria-pressed={i === active}
                aria-label={`Afficher la vue : ${v.nom}`}
                onMouseEnter={() => choisir(i)}
                onFocus={() => choisir(i)}
                onClick={() => choisir(i)}
              >
                <Image src={v.image} alt="" fill placeholder="blur" sizes="8rem" className={styles.vignetteImage} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
