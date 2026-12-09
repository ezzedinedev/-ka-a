import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { Planche } from "@/features/projets/planche";
import type { Projet } from "@/features/projets/projets-data";
import { projetsPublies } from "@/features/contenus/publications";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Nos projets · KAÏA",
  description:
    "L’aérogare de Fada N’Gourma, conçue avec Ateliers 3 Architectes pour la SAFA, et d’autres études de KAÏA en images de synthèse : habitat, intérieur, extérieur.",
  alternates: { canonical: "/projets" },
};

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Une vue d'un projet sans fiche, dans un cadre à encoches qui porte sa catégorie. */
function Vignette({ projet, rang, delai, sizes, className }: { projet: Projet; rang: number; delai: number; sizes: string; className?: string }) {
  const v = projet.vues[(projet.couverture + rang) % projet.vues.length];
  return (
    <Cadre
      className={`${styles.visuel} ${className ?? ""}`}
      rayon="1.5rem"
      revele
      parallaxe
      delai={delai}
      haut={rang === 0 ? <span className={styles.categorie}>{projet.categorie}</span> : undefined}
    >
      <Image src={v.image} alt={v.alt} fill placeholder="blur" sizes={sizes} className={styles.photo} />
      {rang === 0 && <span className={styles.synthese}>Image de synthèse</span>}
    </Cadre>
  );
}

/**
 * « Nos projets » (cahier des charges §5.3). L'aérogare de Fada N'Gourma en vedette, sur sa
 * planche de huit vues, avec sa fiche ; puis les études reçues sans fiche, montrées pour ce
 * qu'elles sont. Pas de filtres tant qu'il n'y a qu'un projet par catégorie : ils n'aideraient
 * personne. À ajouter quand KAÏA aura fourni d'autres fiches.
 */
export default async function PageProjets() {
  const [vedette, ...autres] = await projetsPublies();
  const [villas, ...duo] = autres;

  return (
    <>
      <SiteNav current="/projets" />
      <main id="contenu" tabIndex={-1} className={`outline-none ${styles.page}`}>
        <header className={styles.entete}>
          <h1 className={styles.titre}>
            <Mots texte="Nos projets" delai={80} />
          </h1>
          <p className={styles.chapeau}>
            Des projets montrés tels qu’ils sont aujourd’hui : en études, en images de synthèse. Un équipement public en avant-projet, et des études d’habitat,
            d’intérieur et d’extérieur.
          </p>
        </header>

        {/* ---------- En vedette : l'aérogare de Fada N'Gourma ---------- */}
        <section aria-labelledby="vedette-titre" className={styles.vedette}>
          <Planche
            vues={vedette.vues}
            couverture={vedette.couverture}
            titre={vedette.titre}
            idTitre="vedette-titre"
            href={`/projets/${vedette.slug}`}
            etiquette={`${vedette.etat} · ${vedette.pays}`}
          />

          <div className={styles.vedetteBas}>
            <div className={styles.vedetteTexte} data-revele="monte">
              <p className={styles.description}>{vedette.description}</p>
              <Link href={`/projets/${vedette.slug}`} className={styles.action}>
                Découvrir le projet
                <span className={styles.pastille}>
                  <Fleche />
                </span>
              </Link>
            </div>
            <dl className={styles.fiche}>
              {vedette.fiche.map((f, i) => (
                <div key={f.terme} className={styles.ficheLigne} style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                  <span className={styles.filet} data-revele="trait" aria-hidden="true" />
                  <dt data-revele="monte">{f.terme}</dt>
                  <dd data-revele="monte">{f.valeur}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- Les autres études ---------- */}
        <section aria-labelledby="etudes-titre" className={styles.etudes}>
          <div className={styles.etudesTete}>
            <span className={styles.filetHaut} data-revele="trait" aria-hidden="true" />
            <h2 id="etudes-titre" className={styles.sectionTitre} data-revele="monte">
              D’autres études, en images
            </h2>
            <p className={styles.sectionChapeau} data-revele="monte">
              Habitat, intérieur et extérieur : trois projets de KAÏA vus en images de synthèse.
            </p>
          </div>

          <article aria-labelledby={`${villas.slug}-titre`} className={styles.villas}>
            <div className={styles.villasPlanche}>
              <Vignette projet={villas} rang={0} delai={0} sizes="(min-width: 1024px) 60vw, 100vw" className={styles.villasGrande} />
              <Vignette projet={villas} rang={1} delai={140} sizes="(min-width: 1024px) 34vw, 50vw" />
              <Vignette projet={villas} rang={2} delai={240} sizes="(min-width: 1024px) 34vw, 50vw" />
            </div>
            <div className={styles.legende} data-revele="monte">
              <h3 id={`${villas.slug}-titre`} className={styles.nom}>
                {villas.titre}
              </h3>
              <p className={styles.texte}>{villas.description}</p>
            </div>
          </article>

          <div className={styles.duo}>
            {duo.map((p, i) => (
              <article key={p.slug} aria-labelledby={`${p.slug}-titre`} className={styles.etude}>
                <Vignette projet={p} rang={0} delai={i * 140} sizes="(min-width: 768px) 46vw, 100vw" />
                <div className={styles.legende} data-revele="monte" style={{ "--d": `${200 + i * 140}ms` } as CSSProperties}>
                  <h3 id={`${p.slug}-titre`} className={styles.nom}>
                    {p.titre}
                  </h3>
                  <p className={styles.texte}>{p.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Votre projet ---------- */}
        <section aria-labelledby="votre-titre" className={styles.votre}>
          <span className={styles.filetHaut} data-revele="trait" aria-hidden="true" />
          <h2 id="votre-titre" className={styles.votreTitre} data-revele="monte">
            Un projet à nous confier ?
          </h2>
          <p className={styles.votreTexte} data-revele="monte">
            Maison, équipement, aménagement : décrivez-le, nous vous répondons avec l’accompagnement adapté.
          </p>
          <div className={styles.votreAction} data-revele="monte">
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
      <Revelation key="/projets" />
    </>
  );
}
