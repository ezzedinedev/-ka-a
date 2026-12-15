"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useExpertises } from "@/features/contenus/contexte";
import { Cadre } from "@/components/cadre/cadre";
import { DessinOuvrage } from "./dessin-ouvrage";
import styles from "./orientation.module.css";

const BESOINS: Record<string, string> = {
  architecture: "Concevoir un bâtiment",
  "etude-genie-civil": "Étudier une structure",
  "management-projets-construction": "Piloter un chantier",
  "urbanisme-amenagement-territorial": "Aménager un quartier",
  "gestion-patrimoine": "Entretenir un bâtiment",
  "recherche-innovation-developpement": "Étudier un matériau",
  "solutions-digitales": "Créer un outil numérique",
  "formation-expertise-conseil": "Former mon équipe",
};

function Fleche({ direction = 0 }: { direction?: number }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: `rotate(${direction}deg)` }}
    >
      <path d="M3 10h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export function Orientation({ titre, texte }: { titre: string; texte: string }) {
  const metiers = useExpertises();
  const [indice, choisir] = useState(0);
  const planche = useRef<HTMLDivElement>(null);
  const [visible, montrer] = useState(false);
  useEffect(() => {
    const element = planche.current;
    if (!element) return;
    const approche = new IntersectionObserver(
      ([entree]) => {
        if (!entree.isIntersecting) return;
        montrer(true);
        approche.disconnect();
      },
      { rootMargin: "400px" },
    );
    approche.observe(element);
    return () => approche.disconnect();
  }, []);
  const metier = metiers[indice];
  function avancer(pas: number) {
    choisir((i) => (i + pas + metiers.length) % metiers.length);
  }
  return (
    <section id="orientation" aria-labelledby="hesitation-titre" className={styles.section}>
      <header className={styles.entete}>
        <h2 id="hesitation-titre">{titre}</h2>
        <div>
          <p>{texte}</p>
          <Link href="/contact#message-titre" className={styles.conseil}>
            Demander conseil <Fleche direction={-45} />
          </Link>
        </div>
      </header>
      <noscript>
        <ul className={styles.sommaire}>
          {metiers.map((m) => (
            <li key={m.slug}>
              <Link href={`/expertises/${m.slug}`}>
                {BESOINS[m.slug]}
                <span>{m.court}</span>
              </Link>
            </li>
          ))}
        </ul>
      </noscript>
      <div className={styles.planche} ref={planche}>
        <div className={styles.choix}>
          <label htmlFor="besoin-metier">Je souhaite</label>
          <div className={styles.saisie}>
            <select id="besoin-metier" onChange={(e) => choisir(e.currentTarget.selectedIndex)} value={metier.slug}>
              {metiers.map((m) => (
                <option value={m.slug} key={m.slug}>
                  {BESOINS[m.slug] ?? m.court}
                </option>
              ))}
            </select>
            <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.75" fill="none" aria-hidden="true">
              <path d="m4 8 7 7 7-7" />
            </svg>
          </div>
        </div>
        <h3 className={styles.metier} aria-live="polite" aria-atomic="true">
          {metier.court}
        </h3>
        <Cadre
          className={styles.feuille}
          fond="var(--color-kaia-bleu-nuit)"
          rayon="1.5rem"
          bas={
            <div className={styles.navigation}>
              <button type="button" aria-label="Besoin précédent" onClick={() => avancer(-1)}>
                <Fleche direction={180} />
              </button>
              <button type="button" aria-label="Besoin suivant" onClick={() => avancer(1)}>
                <Fleche />
              </button>
            </div>
          }
        >
          {visible && (
            <>
              <DessinOuvrage slug={metier.slug} />
              <span className={styles.mention}>Image de synthèse</span>
            </>
          )}
        </Cadre>
        <div className={styles.reponse}>
          <p>{metier.description}</p>
          <div className={styles.actions}>
            <Link href={`/parlons-de-votre-projet?prestation=${metier.slug}`} className={styles.projet}>
              Présenter mon projet{" "}
              <span>
                <Fleche direction={-45} />
              </span>
            </Link>
            <Link href={`/expertises/${metier.slug}`} className={styles.fiche}>
              Voir la fiche<span className="sr-only"> — {metier.titre}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
