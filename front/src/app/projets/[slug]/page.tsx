import { resume } from "@/lib/resume";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RetourCatalogue } from "@/features/projets/navigation-projet";
import { PhotoProjet } from "@/features/projets/photo-projet";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { type CSSProperties, Fragment } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import { Projets } from "@/features/accueil/projets";
import { FADA } from "@/features/accueil/projets-data";
import { directeur } from "@/features/contenus/fusion";
import { lirePublications, projetsPublies } from "@/features/contenus/publications";
import { AvantApres } from "@/features/projets/avant-apres";
import { GalerieProjet } from "@/features/projets/galerie-projet";
import { ImmersionChantier } from "@/features/projets/immersion-chantier";
import { FicheMotion } from "@/features/projets/fiche-motion";
import { AVEC_FICHE } from "@/features/projets/projets-data";
import styles from "./page.module.css";
import { adresseAccueil } from "@/features/agence/identite-site";

/*
 * Fiche d'un projet (cahier des charges §5.3) : la vue de couverture en plein cadre, le récit et
 * la fiche (seulement ce qu'écrivent les documents de KAÏA), l'avant / après d'un chantier livré,
 * la galerie de toutes les vues, puis la demande et le projet suivant. Pas d'année, de surface ni
 * de montant : KAÏA ne les a pas donnés.
 */

// Avec cacheComponents, « dynamicParams » n'existe plus : un slug inconnu tombe sur notFound().
export function generateStaticParams() {
  return AVEC_FICHE.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = (await projetsPublies()).find((projet) => projet.aUneFiche && projet.slug === slug);
  if (!p) return {};
  return {
    title: `${p.titre} · Nos projets · KAÏA`.length > 62 ? `${p.titre} · KAÏA` : `${p.titre} · Nos projets · KAÏA`,
    description: resume(p.description),
    alternates: { canonical: `/projets/${p.slug}` },
    openGraph: { title: `${p.titre} · KAÏA`, description: resume(p.description), images: [{ url: p.vues[p.couverture].image.src }] },
  };
}

function Fleche({ taille = 18, bas = false }: { taille?: number; bas?: boolean }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 14 14" fill="none" aria-hidden="true" style={bas ? { rotate: "135deg" } : undefined}>
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Un titre dont les mots montent derrière leur ligne à l'entrée à l'écran (FicheMotion, data-titre).
 */
function TitreMots({ texte }: { texte: string }) {
  const mots = texte.split(" ");
  return mots.map((m, i) => (
    <Fragment key={i}>
      <span className={styles.ligneMot}>
        <span data-m="">{m}</span>
      </span>
      {i < mots.length - 1 && " "}
    </Fragment>
  ));
}

const enLettres = ["zéro", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];

export default async function PageProjet({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const [projets, publications] = await Promise.all([projetsPublies(), lirePublications()]);
  const regard = slug === "epp-abia-koumassi" ? publications["regard-epp"]?.texte : null;
  const pdg = directeur(publications);
  const p = projets.find((projet) => projet.aUneFiche && projet.slug === slug);
  if (!p) notFound();

  const couverture = p.vues[p.couverture];
  const prestations = EXPERTISES.filter((e) => p.expertises?.includes(e.slug));
  const demande = `/parlons-de-votre-projet${prestations[0] ? `?prestation=${prestations[0].slug}` : ""}`;
  const nombre = enLettres[p.vues.length] ?? String(p.vues.length);
  // Photos de chantier, images de synthèse, ou les deux (un projet en chantier : les rendus puis les photos).
  const nbPhotos = p.vues.filter((v) => v.alt.startsWith("Photo")).length;
  const nature = nbPhotos === p.vues.length ? "photos" : nbPhotos === 0 ? "synthese" : "mixte";
  const mot = { photos: "photos", synthese: "vues", mixte: "images" }[nature];
  const recit = p.recit ?? [];
  // La fiche : la nature, puis les faits écrits dans les documents (à défaut, le lieu et la phase).
  const faits = [
    { terme: "Nature", valeur: p.categorie },
    ...(p.fiche.length > 0
      ? p.fiche
      : [...(p.lieu || p.pays ? [{ terme: "Lieu", valeur: (p.lieu ?? p.pays) as string }] : []), ...(p.etat ? [{ terme: "Phase", valeur: p.etat }] : [])]),
    { terme: "Images", valeur: { photos: "Photos du chantier", synthese: "Images de synthèse", mixte: "Images de synthèse et photos du chantier" }[nature] },
  ];
  const paires = (p.paires ?? []).map((x) => ({ titre: x.titre, avant: p.vues[x.avant], apres: p.vues[x.apres] }));
  // Le film du chantier : la section ne paraît que si le fichier est bien dans public/videos.
  const videos = join(process.cwd(), "public", "videos");
  const film =
    p.film && existsSync(join(videos, p.film.fichier))
      ? {
          src: `/videos/${p.film.fichier}`,
          extrait: p.film.extrait && existsSync(join(videos, p.film.extrait)) ? `/videos/${p.film.extrait}` : undefined,
          affiche: p.vues[p.film.affiche].image,
          duree: `${Math.floor(p.film.duree / 60)}\u00a0min ${String(p.film.duree % 60).padStart(2, "0")}\u00a0s`,
        }
      : undefined;
  // Voir aussi : le projet suivant qui a une fiche (on repart du début après le dernier).
  const avecFiche = projets.filter((x) => x.aUneFiche);
  const rang = avecFiche.findIndex((x) => x.slug === p.slug);
  const autre = avecFiche.length > 1 ? avecFiche[(rang + 1) % avecFiche.length] : undefined;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: p.titre,
      description: p.description,
      genre: p.categorie,
      image: p.vues.map((v) => new URL(v.image.src, adresseAccueil).href),
      ...(p.lieu && { contentLocation: { "@type": "Place", name: p.lieu } }),
      ...(p.concepteurs && { creator: p.concepteurs.map((name) => ({ "@type": "Organization", name })) }),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: new URL("/", adresseAccueil).href },
        { "@type": "ListItem", position: 2, name: "Nos projets", item: new URL("/projets", adresseAccueil).href },
        { "@type": "ListItem", position: 3, name: p.titre, item: new URL(`/projets/${p.slug}`, adresseAccueil).href },
      ],
    },
  ];

  // La galerie : toutes les vues, en mosaïque. Repli de la salle 3D du Fada sans WebGL.
  const galerie = (
    <section id="visite" aria-labelledby="visite-titre" className={styles.galerie}>
      <div className={styles.galerieTete}>
        <h2 id="visite-titre" className={styles.sectionTitre} data-titre="">
          <TitreMots texte={nature === "photos" ? `Le chantier en ${nombre} photos` : `Le projet en ${nombre} ${mot}`} />
        </h2>
        <p className={styles.sectionChapeau} data-revele="monte">
          {nature === "photos" && "Photos prises sur le chantier."}
          {nature === "mixte" && "Les images de synthèse du projet, puis les photos du chantier en cours."}
          {nature === "synthese" && `Toutes les vues sont des images de synthèse${p.concepteurs ? ` ; conception : ${p.concepteurs.join(" et ")}` : ""}.`}{" "}
          Chacune s’ouvre en grand.
        </p>
      </div>
      <GalerieProjet vues={p.vues} chapitres={p.chapitres} />
    </section>
  );

  return (
    <>
      <SiteNav current="/projets" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* ---------- Premier écran : la vue de couverture en plein cadre ---------- */}
        <section aria-labelledby="projet-titre" className={styles.hero}>
          <div className={styles.heroTete}>
            <RetourCatalogue slug={p.slug} className={styles.retour}>
              <span className={styles.retourRond} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M11.5 7h-9M6.5 3 2.5 7l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              Nos projets
            </RetourCatalogue>
            <p className={styles.etat}>
              {p.etat && <span className={styles.etatPoint}>{p.etat}</span>}
              {p.pays && <span>{p.pays}</span>}
            </p>
          </div>

          <PhotoProjet slug={p.slug}>
            <div className={styles.scene} data-recul="image">
              <div className={styles.sceneImage}>
                <Image
                  src={couverture.image}
                  alt={couverture.alt}
                  fill
                  priority
                  fetchPriority="high"
                  placeholder="blur"
                  sizes="100vw"
                  className={styles.photo}
                />
              </div>
              {!p.photos && <span className={styles.synthese}>Image de synthèse</span>}
              <div className={styles.cartel}>
                <h1 id="projet-titre" className={styles.titre}>
                  <Mots texte={p.titre} delai={420} />
                </h1>
              </div>
              <div className={styles.coin}>
                <a href="#visite" className={styles.rond} aria-label={`Voir les ${p.vues.length} ${mot} du projet`}>
                  <Fleche taille={22} bas />
                </a>
              </div>
            </div>
          </PhotoProjet>
          <div className={styles.heroBas}>
            <p className={styles.chapeau}>{p.description}</p>
            <a href="#visite" className={styles.action}>
              Voir les {p.vues.length} {mot}
              <span className={styles.pastille}>
                <Fleche bas />
              </span>
            </a>
          </div>
        </section>

        {/* ---------- Le projet : le récit à gauche, la fiche à droite ---------- */}
        <section aria-labelledby="fiche-titre" className={`${styles.fiche} ${recit.length > 0 ? "" : styles.ficheSeule}`}>
          <div className={styles.ficheTexte}>
            <h2 id="fiche-titre" className={styles.sectionTitre} data-titre="">
              <TitreMots texte="Le projet" />
            </h2>
            {recit.length > 0 && (
              <div className={styles.recit}>
                {recit.map((paragraphe, i) =>
                  i === 0 ? (
                    <p key={i} className={styles.recitTete}>
                      {paragraphe}
                    </p>
                  ) : (
                    <p key={i} data-revele="monte" style={{ "--d": `${(i - 1) * 90}ms` } as CSSProperties}>
                      {paragraphe}
                    </p>
                  ),
                )}
              </div>
            )}
          </div>

          <aside className={styles.carte} aria-label="Fiche du projet" data-fiche="">
            <dl className={styles.faits}>
              {faits.map((f) => (
                <div key={f.terme} className={styles.fait} data-fait="">
                  <span className={styles.faitFilet} data-filet="" aria-hidden="true" />
                  <dt>{f.terme}</dt>
                  <dd>{f.valeur}</dd>
                </div>
              ))}
              {prestations.length > 0 && (
                <div className={styles.fait} data-fait="">
                  <span className={styles.faitFilet} data-filet="" aria-hidden="true" />
                  <dt>{prestations.length > 1 ? "Prestations de KAÏA" : "Prestation de KAÏA"}</dt>
                  <dd className={styles.prestations}>
                    {prestations.map((e) => (
                      <Link key={e.slug} href={`/expertises/${e.slug}`} className={styles.prestation}>
                        {e.titre}
                        <Fleche taille={14} />
                      </Link>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
            <Link href={demande} className={styles.carteAction} data-fait="">
              Un projet semblable{" "}? Parlons-en
              <Fleche taille={16} />
            </Link>
          </aside>
        </section>

        {/* ---------- Avant / après : les paires des rapports de chantier ---------- */}
        {paires.length > 0 && (
          <section aria-labelledby="avant-apres-titre" className={styles.avantApres}>
            <div className={styles.galerieTete}>
              <h2 id="avant-apres-titre" className={styles.sectionTitre} data-titre="">
                <TitreMots texte="Avant, après" />
              </h2>
              <p className={styles.sectionChapeau} data-revele="monte">
                Les mêmes endroits, photographiés avant puis après les travaux. Faites glisser la poignée pour comparer.
              </p>
            </div>
            <AvantApres paires={paires} />
          </section>
        )}

        {typeof regard === "string" && regard.trim() && (
          <section id="regard" aria-labelledby="regard-titre" className={styles.regard}>
            <h2 id="regard-titre">Le regard de l’architecte</h2>
            <figure>
              <blockquote>« {regard.trim()} »</blockquote>
              <figcaption>
                <Link href="/agence#mot-du-directeur">{pdg.nomComplet}</Link>
                <br />
                {pdg.fonction}
              </figcaption>
            </figure>
          </section>
        )}

        {/* ---------- Immersion : le film du chantier ---------- */}
        {film && (
          <section aria-labelledby="immersion-titre" className={styles.immersion}>
            <div className={styles.immersionTete}>
              <h2 id="immersion-titre" className={styles.immersionTitre} data-titre="">
                <TitreMots texte="Immersion avec nous dans le chantier" />
              </h2>
            </div>
            <ImmersionChantier film={film.src} extrait={film.extrait} affiche={film.affiche} duree={film.duree} legende={`${p.titre}, ${p.lieu ?? p.pays}`} />
          </section>
        )}

        {/*
          ---------- La galerie ----------
          Pour le Fada, la salle 3D de l'accueil (les rendus accrochés en hémicycle, la caméra qui
          tourne au défilement) ; sans WebGL, la galerie. Pour les autres projets, la galerie.
        */}
        {p.slug === FADA.slug ? (
          <Projets
            id="visite"
            titre={`L’aérogare en ${nombre} vues`}
            chapeau="Du parvis aux pistes, faites défiler les vues de l’aérogare."
            surFiche
            repli={galerie}
          />
        ) : (
          galerie
        )}

        {/* ---------- Votre projet ---------- */}
        <section aria-labelledby="votre-titre" className={styles.votre}>
          <div className={styles.votreCarte} data-pose="">
            <h2 id="votre-titre" className={styles.votreTitre} data-titre="">
              <TitreMots texte="Un projet dans le même esprit ?" />
            </h2>
            <Link href={demande} className={styles.actionClaire}>
              Décrire mon projet
              <span className={styles.pastilleBleue}>
                <Fleche />
              </span>
            </Link>
          </div>
        </section>

        {/* ---------- Les autres projets ---------- */}
        {autre && (
          <section aria-labelledby="suite-titre" className={styles.suite}>
            <span className={styles.filetHaut} data-revele="trait" aria-hidden="true" />
            <Link href={`/projets/${autre.slug}`} className={styles.suivante}>
              <span className={styles.suivanteTexte} data-revele="monte">
                <span className={styles.suivanteRepere}>Projet suivant</span>
                <span id="suite-titre" className={styles.suivanteTitre} data-titre="">
                  <TitreMots texte={autre.titre} />
                </span>
              </span>
              <Cadre
                className={styles.suivanteVisuel}
                rayon="1.5rem"
                revele
                parallaxe
                curseur="Projet suivant"
                delai={150}
                bas={
                  <span className={styles.rondSuivant} aria-hidden="true">
                    <Fleche taille={20} />
                  </span>
                }
              >
                <Image src={autre.vues[autre.couverture].image} alt="" fill sizes="(min-width: 1024px) 36vw, 100vw" className={styles.suivantePhoto} />
              </Cadre>
            </Link>
          </section>
        )}
      </main>
      <PiedDePage />
      <Revelation key={p.slug} />
      <FicheMotion key={`motion-${p.slug}`} />
      {/* Sans JavaScript, les entrées (Motion) ne joueraient pas : leurs états de départ sont levés. */}
      <noscript>
        <style>{"[data-entree]{clip-path:none!important}[data-entree] *,[data-entree-liste]>li{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
