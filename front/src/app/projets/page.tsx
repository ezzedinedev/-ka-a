import { PageStructuree } from "@/features/agence/page-structuree";
import type { Metadata } from "next";
import Link from "next/link";
import { LienFiche } from "@/features/projets/navigation-projet";
import type { CSSProperties } from "react";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { lirePublications, projetsPublies } from "@/features/contenus/publications";
import { Catalogue, type Carte } from "@/features/projets/catalogue";
import { Planche } from "@/features/projets/planche";
import { FAMILLES } from "@/features/projets/projets-data";
import styles from "./page.module.css";
import { page } from "@/features/contenus/fusion";

export const metadata: Metadata = {
  title: "Projets d’architecture en Côte d’Ivoire et au Burkina Faso · KAÏA",
  description:
    "Une sélection de projets de KAÏA : l’aérogare de Fada N’Gourma, de l’habitat, des équipements et des lieux de culte en études, des chantiers livrés à Abidjan.",
  alternates: { canonical: "/projets" },
};

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * « Nos projets » (cahier des charges §5.3). Un en-tête et ses repères (comptés sur les données),
 * l'aérogare de Fada N'Gourma en vedette sur sa planche, puis le catalogue de tous les autres
 * projets, filtrable par famille. Les chiffres de l'en-tête ne disent que ce que montre la page.
 */
export default async function PageProjets() {
  const textes = page(await lirePublications(), "page-projets");
  const projets = await projetsPublies();
  const [vedette, ...autres] = projets;

  const cartes: Carte[] = autres.map((p) => {
    const v = p.vues[p.couverture];
    return {
      slug: p.slug,
      titre: p.titre,
      categorie: p.categorie,
      famille: p.famille,
      repere: [p.lieu ?? p.pays, p.etat].filter(Boolean).join(" · ") || "Étude",
      vues: p.vues.length,
      image: v.image,
      alt: v.alt,
      lien: p.aUneFiche,
      photos: Boolean(p.photos),
    };
  });

  const pays = new Set(projets.map((p) => p.pays).filter(Boolean)).size;
  const livres = projets.filter((p) => p.etat === "Réalisé").length;
  const reperes = [
    { valeur: projets.length, libelle: "projets présentés" },
    { valeur: livres, libelle: livres > 1 ? "chantiers livrés" : "chantier livré" },
    { valeur: pays, libelle: "pays" },
  ].filter((r) => r.valeur > 0);

  return (
    <>
      <SiteNav current="/projets" />
      <main id="contenu" tabIndex={-1} className={`outline-none ${styles.page}`}>
        <header className={styles.entete}>
          <h1 className={styles.titre}>
            <Mots texte="Nos projets" delai={80} />
          </h1>
          <div className={styles.enteteDroite}>
            <p className={styles.chapeau}>{textes.chapeau}</p>
            <dl className={styles.reperes}>
              {reperes.map((r, i) => (
                <div key={r.libelle} className={styles.repere} style={{ "--d": `${200 + i * 90}ms` } as CSSProperties}>
                  <dt>{r.libelle}</dt>
                  <dd>{String(r.valeur).padStart(2, "0")}</dd>
                </div>
              ))}
            </dl>
            <a href="#tous-titre" className={styles.accesCatalogue}>
              Explorer les autres projets
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M9 2v13m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </header>

        {/* ---------- En vedette : l'aérogare de Fada N'Gourma ---------- */}
        <section aria-labelledby="vedette-titre" className={styles.vedette}>
          <Planche
            vues={vedette.vues}
            couverture={vedette.couverture}
            titre={vedette.titre}
            idTitre="vedette-titre"
            slug={vedette.slug}
            etiquette={`${vedette.etat} · ${vedette.pays}`}
          />

          <div className={styles.vedetteBas}>
            <div className={styles.vedetteTexte} data-revele="monte">
              <p className={styles.description}>{vedette.description}</p>
              <LienFiche slug={vedette.slug} className={styles.action}>
                Découvrir le projet
                <span className={styles.pastille}>
                  <Fleche />
                </span>
              </LienFiche>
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

        {/* ---------- Les autres projets de la sélection ---------- */}
        <section aria-labelledby="tous-titre" className={styles.tous}>
          <div className={styles.tousTete}>
            <span className={styles.filetHaut} data-revele="trait" aria-hidden="true" />
            <h2 id="tous-titre" className={styles.sectionTitre} data-revele="monte">
              {textes.tousTitre}
            </h2>
          </div>
          <Catalogue cartes={cartes} familles={FAMILLES} />
        </section>

        {/* ---------- Votre projet ---------- */}
        <section aria-labelledby="votre-titre" className={styles.votre}>
          <span className={styles.filetHaut} data-revele="trait" aria-hidden="true" />
          <h2 id="votre-titre" className={styles.votreTitre} data-revele="monte">
            {textes.votreTitre}
          </h2>
          <p className={styles.votreTexte} data-revele="monte">
            {textes.votreTexte}
          </p>
          <div className={styles.votreAction} data-revele="monte">
            <Link href="/parlons-de-votre-projet" className={styles.action}>
              Décrire mon projet
              <span className={styles.pastille}>
                <Fleche />
              </span>
            </Link>
          </div>
        </section>
      </main>
      <PiedDePage />
      <PageStructuree chemin="/projets" titre="Nos projets" fiches={projets.filter((p) => p.aUneFiche)} />
      <Revelation key="/projets" />
    </>
  );
}
