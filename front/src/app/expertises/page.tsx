import type { Metadata } from "next";
import Link from "next/link";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { IndexExpertises } from "@/features/expertises/index-expertises";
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

/**
 * Les huit prestations officielles (cahier des charges §4), dans l'ordre du catalogue, en index
 * (features/expertises/index-expertises). Le titre monte mot à mot au chargement ; les lignes
 * entrent au défilement. En mode doux, tout est posé d'emblée.
 */
export default function Expertises() {
  return (
    <>
      <SiteNav current="/expertises" />
      <main id="contenu" tabIndex={-1} className={`outline-none ${styles.page}`}>
        <header className={styles.entete}>
          <h1 className={styles.titre}>
            <Mots texte="Nos expertises" delai={80} />
          </h1>
          <div className={styles.intro}>
            <p className={styles.chapeau}>
              Huit prestations pour accompagner particuliers, entreprises et institutions, de la première étude à la vie du bâtiment.
            </p>
          </div>
        </header>

        <IndexExpertises />

        <section aria-labelledby="hesitation-titre" className={styles.hesitation}>
          <span className={styles.hesitationFilet} data-revele="trait" aria-hidden="true" />
          <h2 id="hesitation-titre" className={styles.hesitationTitre} data-revele="monte">
            Vous ne savez pas quelle prestation choisir ?
          </h2>
          <p className={styles.hesitationTexte} data-revele="monte">
            Décrivez votre projet : nous vous orientons vers le bon accompagnement.
          </p>
          <div className={styles.hesitationAction} data-revele="monte">
            <Link href="/parlons-de-votre-projet" className={styles.action}>
              Parlons de votre projet
              <span className={styles.pastille}>
                <Fleche />
              </span>
            </Link>
          </div>
        </section>
      </main>
      <PiedDePage />
      <Revelation key="/expertises" />
    </>
  );
}
