import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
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

const numero = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Les huit prestations officielles (cahier des charges §4), dans l'ordre du catalogue.
 * Mouvement : le titre monte mot à mot au chargement ; chaque cadre se découvre en entrant à
 * l'écran, colonne après colonne ; au survol, la photo s'assombrit et les domaines couverts
 * remontent sur l'image. En mode doux, tout est posé d'emblée.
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
            <nav aria-label="Aller à une expertise" className={styles.sommaire}>
              <ol>
                {EXPERTISES.map((e, i) => (
                  <li key={e.slug} style={{ "--i": i } as CSSProperties}>
                    <a href={`#${e.slug}`} className={styles.puce}>
                      <span className={styles.puceNumero}>{numero(i)}</span>
                      {e.court}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </header>

        <ul className={styles.grille}>
          {EXPERTISES.map((e, i) => (
            <li key={e.slug} id={e.slug} className={styles.item} style={{ "--c": `${(i % 4) * 110}ms` } as CSSProperties}>
              <Link href={`/expertises/${e.slug}`} className={styles.carte}>
                <Cadre
                  className={styles.visuel}
                  rayon="1.5rem"
                  revele
                  delai={(i % 4) * 110}
                  haut={<span className={styles.numero}>{numero(i)}</span>}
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
                  {/* Au survol : les domaines remontent sur la photo (repris en entier sur la fiche). */}
                  <span className={styles.voile} aria-hidden="true">
                    <span className={styles.voileTitre}>Ce que couvre la prestation</span>
                    <span className={styles.voileListe}>
                      {e.domaines.slice(0, 4).map((d, k) => (
                        <span key={d} style={{ "--k": k } as CSSProperties}>
                          {d}
                        </span>
                      ))}
                    </span>
                  </span>
                  {e.synthese && <span className={styles.synthese}>Image de synthèse</span>}
                </Cadre>
                <h2 className={styles.nom} data-revele="monte">
                  <span className={styles.nomTexte}>{e.titre}</span>
                </h2>
                <p className={styles.description} data-revele="monte">
                  {e.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>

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
