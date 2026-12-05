import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { SiteNav } from "@/components/site-nav/site-nav";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Nos expertises · KAÏA",
  description:
    "Architecture, génie civil, gestion de projets, urbanisme, patrimoine, recherche, solutions digitales, formation : les huit prestations de KAÏA.",
  alternates: { canonical: "/expertises" },
};

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Les huit prestations officielles (cahier des charges §4), dans l'ordre du catalogue. */
export default function Expertises() {
  return (
    <>
      <SiteNav current="/expertises" />
      <main id="contenu" tabIndex={-1} className={`outline-none ${styles.page}`}>
        <header className={styles.entete}>
          <h1 className={styles.titre}>Nos expertises</h1>
          <p className={styles.chapeau}>
            Huit prestations pour accompagner particuliers, entreprises et institutions, de la première étude à la vie du bâtiment.
          </p>
        </header>

        <ul className={styles.grille}>
          {EXPERTISES.map((e, i) => (
            <li key={e.slug} className={styles.item} style={{ animationDelay: `${i * 60}ms` }}>
              <Link href={`/expertises/${e.slug}`} className={styles.carte}>
                <Cadre
                  className={styles.visuel}
                  rayon="1.5rem"
                  haut={<span className={styles.numero}>{String(i + 1).padStart(2, "0")}</span>}
                  bas={
                    <span className={styles.rond} aria-hidden="true">
                      <Fleche />
                    </span>
                  }
                >
                  <Image
                    src={e.image}
                    alt={e.alt}
                    fill
                    placeholder="blur"
                    priority={i < 4}
                    sizes="(min-width: 1280px) 24vw, (min-width: 768px) 46vw, 100vw"
                    className={styles.photo}
                    style={{ objectPosition: e.position }}
                  />
                  {e.synthese && <span className={styles.synthese}>Image de synthèse</span>}
                </Cadre>
                <h2 className={styles.nom}>{e.titre}</h2>
                <p className={styles.description}>{e.description}</p>
              </Link>
            </li>
          ))}
        </ul>

        <section aria-labelledby="hesitation-titre" className={styles.hesitation}>
          <h2 id="hesitation-titre" className={styles.hesitationTitre}>
            Vous ne savez pas quelle prestation choisir ?
          </h2>
          <p className={styles.hesitationTexte}>Décrivez votre projet : nous vous orientons vers le bon accompagnement.</p>
          <Link href="/parlons-de-votre-projet" className={styles.action}>
            Parlons de votre projet
            <span className={styles.pastille}>
              <Fleche />
            </span>
          </Link>
        </section>
      </main>
      <PiedDePage />
    </>
  );
}
