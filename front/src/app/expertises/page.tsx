import { PageStructuree } from "@/features/agence/page-structuree";
import type { Metadata } from "next";
import Link from "next/link";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { Orientation } from "@/features/expertises/orientation";
import { IndexExpertises } from "@/features/expertises/index-expertises";
import styles from "./page.module.css";
import { lirePublications } from "@/features/contenus/publications";
import { expertises, page } from "@/features/contenus/fusion";

export const metadata: Metadata = {
  title: "Nos expertises en architecture et ingénierie · KAÏA",
  description: "Les huit métiers de KAÏA : architecture, génie civil, gestion de projets, urbanisme, patrimoine, recherche, solutions digitales et formation.",
  alternates: { canonical: "/expertises" },
};

/**
 * Les huit prestations officielles (cahier des charges §4), dans l'ordre du catalogue, en index
 * (features/expertises/index-expertises). Le titre monte mot à mot au chargement ; les lignes
 * entrent au défilement. En mode doux, tout est posé d'emblée.
 */
export default async function Expertises() {
  const publications = await lirePublications();
  const textes = page(publications, "page-expertises");
  return (
    <>
      <SiteNav current="/expertises" />
      <main id="contenu" tabIndex={-1} className={`outline-none ${styles.page}`}>
        <header className={styles.entete}>
          <h1 className={styles.titre}>
            <Mots texte="Nos expertises" delai={80} />
          </h1>
          <div className={styles.intro}>
            <p className={styles.chapeau}>{textes.chapeau}</p>
            <Link href="#orientation" className={styles.guide}>
              Aidez-moi à choisir
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 1v13m-5-5 5 5 5-5" />
              </svg>
            </Link>
          </div>
        </header>

        <IndexExpertises />

        <Orientation titre={textes.hesitationTitre} texte={textes.hesitationTexte} />
      </main>
      <PiedDePage />
      <PageStructuree chemin="/expertises" titre="Nos expertises" fiches={expertises(publications)} />
      <Revelation key="/expertises" />
    </>
  );
}
