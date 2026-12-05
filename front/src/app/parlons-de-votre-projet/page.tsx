import type { Metadata } from "next";
import { Suspense } from "react";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { SiteNav } from "@/components/site-nav/site-nav";
import { FormulaireDepuisAdresse } from "@/features/demande/depuis-adresse";
import { Formulaire } from "@/features/demande/formulaire";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Parlons de votre projet · KAÏA",
  description:
    "Décrivez votre projet d’architecture, de construction ou d’aménagement : l’équipe de KAÏA étudie votre demande et vous recontacte.",
};

const entete = (
  <div className={styles.entete}>
    <h1 className={styles.titre}>Parlons de votre projet</h1>
    <p className={styles.chapeau}>Quelques réponses suffisent : l’équipe de KAÏA étudie votre demande et vous recontacte.</p>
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
    </>
  );
}
