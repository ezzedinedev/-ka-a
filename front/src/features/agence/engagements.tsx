"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./engagements.module.css";

type Engagement = { titre: string; texte: string };

/**
 * Les engagements en séquence, sur fond bleu. Grand écran, mouvement permis (data-sequence, posé
 * par le script) : la section reste à l'écran pendant quatre crans de défilement et un seul
 * engagement occupe la scène à la fois, en très grand ; quatre segments disent où l'on en est.
 * Ailleurs (téléphone, mode doux, sans script) : la même liste, fixe et entièrement lisible.
 * Les quatre engagements restent toujours dans le document (une liste ordonnée) : seuls leur
 * affichage et leur ordre d'apparition changent.
 */
export function Engagements({ engagements, tete }: { engagements: readonly Engagement[]; tete: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const [actif, setActif] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const requete = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let observateur: IntersectionObserver | null = null;

    const appliquer = () => {
      observateur?.disconnect();
      if (!requete.matches) {
        delete el.dataset.sequence;
        return;
      }
      el.dataset.sequence = "";
      observateur = new IntersectionObserver(
        (entrees) => {
          for (const entree of entrees) {
            if (entree.isIntersecting) setActif(Number((entree.target as HTMLElement).dataset.cran));
          }
        },
        { rootMargin: "-50% 0px -50% 0px" },
      );
      el.querySelectorAll("[data-cran]").forEach((c) => observateur?.observe(c));
    };

    appliquer();
    requete.addEventListener("change", appliquer);
    return () => {
      requete.removeEventListener("change", appliquer);
      observateur?.disconnect();
    };
  }, []);

  return (
    <section ref={section} aria-labelledby="engagements-titre" className={styles.engagements} style={{ "--n": engagements.length } as CSSProperties}>
      {/* Les crans qui pilotent la séquence : un par engagement, sur toute la hauteur de la section. */}
      <div className={styles.crans} aria-hidden="true">
        {engagements.map((e, i) => (
          <span key={e.titre} className={styles.cran} data-cran={i} />
        ))}
      </div>

      <div className={styles.collant}>
        <div className={styles.tete}>
          {tete}
          <div className={styles.progression} aria-hidden="true">
            <span className={styles.compteur}>
              <span key={actif} className={styles.compteurChiffre}>
                {String(actif + 1).padStart(2, "0")}
              </span>
              <span className={styles.compteurTotal}> / {String(engagements.length).padStart(2, "0")}</span>
            </span>
            <span className={styles.segments}>
              {engagements.map((e, i) => (
                <span key={e.titre} className={styles.segment} data-plein={i <= actif ? "" : undefined} />
              ))}
            </span>
          </div>
        </div>

        <ol className={styles.liste}>
          {engagements.map((e, i) => (
            <li key={e.titre} className={styles.engagement} data-actif={i === actif ? "" : undefined} data-passe={i < actif ? "" : undefined}>
              <span className={styles.numero} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className={styles.titre}>
                <span className={styles.titreLigne}>{e.titre}</span>
              </h3>
              <p className={styles.texte}>{e.texte}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
