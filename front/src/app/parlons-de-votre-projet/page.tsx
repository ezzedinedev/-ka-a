import { PageStructuree } from "@/features/agence/page-structuree";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { SiteNav } from "@/components/site-nav/site-nav";
import { FormulaireDepuisAdresse } from "@/features/demande/depuis-adresse";
import { Formulaire } from "@/features/demande/formulaire";
import styles from "./page.module.css";

export const metadata: Metadata = {
  alternates: { canonical: "/parlons-de-votre-projet" },
  title: "Parlons de votre projet · KAÏA",
  description: "Présentez votre projet d’architecture, de construction ou d’aménagement à l’équipe de KAÏA et précisez l’appui dont vous avez besoin.",
};

const entete = (
  <div className={styles.entete}>
    <h1 className={styles.titre}>Parlons de votre projet</h1>
    <p className={styles.chapeau}>Où en êtes-vous et de quel accompagnement avez-vous besoin ?</p>
  </div>
);

export default function ParlonsDeVotreProjet() {
  return (
    <>
      <SiteNav current="/parlons-de-votre-projet" />
      <main id="contenu" tabIndex={-1} className={`outline-none ${styles.page}`}>
        {/* L'adresse n'est connue qu'au navigateur : la page prérendue montre le formulaire vierge. */}
        <Suspense fallback={<Formulaire entete={entete} />}>
          <FormulaireDepuisAdresse entete={entete} />
        </Suspense>
      </main>
      <PiedDePage />
      <PageStructuree chemin="/parlons-de-votre-projet" titre="Parlons de votre projet" />
    </>
  );
}
