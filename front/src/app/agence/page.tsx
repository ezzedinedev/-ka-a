import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, Fragment } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { AgenceMotion } from "@/features/agence/agence-motion";
import { Engagements } from "@/features/agence/engagements";
import { PRESENCE } from "@/features/agence/agence-data";
import { Conviction } from "@/features/agence/conviction";
import { IMAGES_HISTOIRE, PHOTO_OUVERTURE as photoOuverture, PORTRAIT as portrait } from "@/features/agence/images-agence";
import { Metiers } from "@/features/agence/metiers";
import { identiteAgence, adresseAccueil } from "@/features/agence/identite-site";
import { Recit } from "@/features/agence/recit";
import { Terrain } from "@/features/agence/terrain";
import * as contenus from "@/features/contenus/fusion";
import { lirePublications, projetsPublies } from "@/features/contenus/publications";
import { FicheMotion } from "@/features/projets/fiche-motion";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const pdg = contenus.directeur(await lirePublications());
  return {
    title: "L’agence KAÏA · Architecture en Côte d’Ivoire et au Burkina Faso",
    description: `Découvrez KAÏA, ses métiers en Côte d’Ivoire et au Burkina Faso, et le mot de son président-directeur général, ${pdg.nomComplet}.`,
    alternates: { canonical: "/agence" },
  };
}

/** Les projets montrés « sur le terrain » : des deux pays, les chantiers livrés d'abord. */
const TERRAIN = ["epp-abia-koumassi", "chefferie-abia-koumassi", "hotel-akwaba", "aerogare-fada-ngourma", "ursa", "centre-basket-ouagadougou"];

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Un titre dont les mots montent derrière leur ligne en entrant à l'écran (FicheMotion, data-titre). */
function Titre({ texte }: { texte: string }) {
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

/**
 * Le titre du premier écran, mot par mot : ses mots montent au chargement (globals.css, « mots »),
 * les deux pays, tenus chacun d'un seul bloc, s'écrivent en bleu.
 */
function motsDuTitre(titre: string): [string, boolean][] {
  return titre
    .replace(/Côte d’Ivoire/g, "Côte\u00a0d’Ivoire")
    .replace(/Burkina Faso/g, "Burkina\u00a0Faso")
    .split(/[ \t\n]+/) // \s couperait aussi l’espace insécable qui soude les noms de pays
    .filter(Boolean)
    .map((mot) => [mot, /^(Côte|Burkina)\u00a0/.test(mot)]);
}

/**
 * « L'agence » (cahier des charges §3.2) :
 * 1. l'ouverture : un chantier livré en plein cadre, la barre posée dedans, le titre et deux actions ;
 * 2. la conviction sur un diptyque : un chantier livré, puis un projet à l'étude qui gagne le cadre ;
 * 3. l'histoire, trois chapitres : l'image reste à l'écran et change à chaque chapitre ;
 * 4. les huit métiers en planche de photos : celle qu'on survole s'ouvre comme une lame ;
 * 5. les engagements, en séquence sur bleu : un seul à la fois occupe la scène ;
 * 6. sur le terrain : des projets réels défilent à l'horizontale pendant qu'on descend ;
 * 7. le mot du PDG, sur marine ;
 * 8. les deux pays qui glissent en sens contraires, et la demande, qui s'ouvre comme un brise-soleil.
 * Textes : features/agence/agence-data.ts (à faire valider par KAÏA). Le parcours de M. Bonego reste à recevoir.
 * Mode doux : tout est lisible et fixe, aucun état de départ n'est écrit côté serveur.
 */
export default async function Agence() {
  const [publications, projets] = await Promise.all([lirePublications(), projetsPublies()]);
  const coord = contenus.coordonnees(publications);
  const pdg = contenus.directeur(publications);
  const laConviction = contenus.conviction(publications);
  const histoire = contenus.histoireAvecImages(publications, IMAGES_HISTOIRE);
  const textes = contenus.page(publications, "page-agence");
  const TITRE = motsDuTitre(textes.titre);
  const ouverture = contenus.imagePubliee(publications, "page-agence", "photo");
  const portraitPublie = contenus.imagePubliee(publications, "directeur", "portrait");
  const engagements = contenus.engagements(publications);
  const terrain = TERRAIN.flatMap((slug) => {
    const p = projets.find((projet) => projet.slug === slug && projet.aUneFiche);
    const vue = p?.vues[p.couverture];
    if (!p || !vue) return [];
    return [{ slug: p.slug, titre: p.titre, lieu: p.lieu ?? p.pays ?? "", image: vue.image, alt: vue.alt, synthese: !p.photos }];
  });
  // Le diptyque de la conviction : un chantier livré (photo), puis un projet à l'étude (image de synthèse).
  const vueDe = (slug: string, nom?: string) => {
    const p = projets.find((projet) => projet.slug === slug);
    const vue = nom ? p?.vues.find((v) => v.nom === nom) : p?.vues[p.couverture];
    return p && vue
      ? { slug: p.slug, titre: p.titre, etat: p.etat, lieu: p.lieu ?? p.pays ?? "", fiche: p.aUneFiche, image: vue.image, alt: vue.alt }
      : undefined;
  };
  // Une vue « après les travaux » choisie par son nom : un plan large, qui tient dans le diptyque.
  const aujourdhui = vueDe("epp-abia-koumassi", "Un bloc de classes sur la cour");
  const demain = vueDe("centre-basket-ouagadougou");
  const metiers = contenus.expertises(publications).map((e) => ({ slug: e.slug, court: e.court, titre: e.titre, image: e.image, position: e.position }));

  const jsonLd = {
    "@context": "https://schema.org",
    ...identiteAgence,
    slogan: coord.slogan,
    email: coord.courriel,
    areaServed: PRESENCE.map((p) => ({ "@type": "Country", name: p.pays })),
    employee: {
      "@type": "Person",
      name: pdg.nomComplet,
      alternateName: pdg.nom,
      jobTitle: pdg.fonction,
      email: pdg.courriel,
      image: new URL((portraitPublie?.image ?? portrait).src, adresseAccueil).href,
    },
  };

  return (
    <>
      <SiteNav current="/agence" surImage />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* ---------- 1. L'ouverture ---------- */}
        <section aria-labelledby="agence-titre" className={styles.ouverture} data-ouverture="">
          <div className={styles.planche} data-ouverture-planche="">
            <Cadre
              className={styles.scene}
              fond="#fff"
              rayon="2rem"
              parallaxe
              bas={
                <Link href="/projets/epp-abia-koumassi" className={styles.legende}>
                  <span>
                    <strong>École primaire publique d’Abia Koumassi</strong>
                    <span className={styles.legendeDetail}>Réhabilitée par KAÏA en 2025, Abidjan</span>
                  </span>
                  <span className={styles.legendeRond} aria-hidden="true">
                    <Fleche />
                  </span>
                </Link>
              }
            >
              <Image
                src={ouverture?.image ?? photoOuverture}
                alt={
                  ouverture
                    ? `Photo : ${ouverture.alt}`
                    : "Photo : le mur à claustras d’un bloc de l’école primaire publique d’Abia Koumassi, après sa réhabilitation, Abidjan au loin."
                }
                fill
                priority
                fetchPriority="high"
                placeholder="blur"
                sizes="100vw"
                className={styles.ouverturePhoto}
              />
              <span className={styles.voile} aria-hidden="true" />
              <div className={styles.sceneContenu} data-ouverture-texte="">
                <h1 id="agence-titre" className={styles.titre}>
                  {TITRE.map(([mot, accent], i) => (
                    <Fragment key={i}>
                      <span className="mots-mot">
                        <span className={accent ? styles.accent : undefined} style={{ "--i": i, "--d": "280ms" } as CSSProperties}>
                          {mot}
                        </span>
                      </span>
                      {i < TITRE.length - 1 && " "}
                    </Fragment>
                  ))}
                </h1>
                <p className={styles.devise}>{coord.slogan}</p>
                <div className={styles.ouvertureActions}>
                  <Link href="/parlons-de-votre-projet" className={styles.actionBlanche}>
                    Parlons de votre projet
                    <span className={styles.actionBlancheRond} aria-hidden="true">
                      <Fleche />
                    </span>
                  </Link>
                  <a className={styles.lireMot} href="#mot-du-directeur">
                    Lire le mot du PDG
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M10 3v14m-6-6 6 6 6-6" />
                    </svg>
                  </a>
                </div>
              </div>
            </Cadre>
          </div>
        </section>

        {/* ---------- 2. La conviction ---------- */}
        {aujourdhui && demain && (
          <Conviction phrase={laConviction.phrase} suite={laConviction.suite} pays={PRESENCE.map((p) => p.pays)} aujourdhui={aujourdhui} demain={demain} />
        )}

        {/* ---------- 3. L'histoire ---------- */}
        <section aria-labelledby="histoire-titre" className={styles.histoire}>
          <div className={styles.entete}>
            <h2 id="histoire-titre" className={styles.sectionTitre} data-titre="">
              <Titre texte={textes.histoireTitre} />
            </h2>
          </div>
          <Recit chapitres={histoire} />
        </section>

        {/* ---------- 4. Les huit métiers ---------- */}
        <section aria-labelledby="metiers-titre" className={styles.metiers}>
          <div className={styles.entete}>
            <h2 id="metiers-titre" className={styles.sectionTitre} data-titre="">
              <Titre texte={textes.metiersTitre} />
            </h2>
            <p className={styles.chapeau}>{textes.metiersChapeau}</p>
          </div>
          <Metiers metiers={metiers} />
        </section>

        {/* ---------- 5. Les engagements ---------- */}
        <Engagements
          engagements={engagements}
          tete={
            <div className={styles.engagementsTete}>
              <h2 id="engagements-titre" className={`${styles.sectionTitre} ${styles.engagementsTitre}`} data-titre="">
                <Titre texte={textes.engagementsTitre} />
              </h2>
            </div>
          }
        />

        {/* ---------- 6. Sur le terrain ---------- */}
        {terrain.length > 0 && (
          <Terrain
            projets={terrain}
            tete={
              <>
                <h2 id="terrain-titre" className={styles.sectionTitre} data-titre="">
                  <Titre texte={textes.terrainTitre} />
                </h2>
                <p className={styles.chapeau}>{textes.terrainChapeau}</p>
                <Link href="/projets" className={styles.lienFleche}>
                  Voir nos projets
                  <Fleche />
                </Link>
              </>
            }
          />
        )}

        {/* ---------- 7. Le mot du PDG ---------- */}
        <section id="mot-du-directeur" aria-labelledby="mot-titre" tabIndex={-1} className={styles.mot}>
          <div className={styles.motGrille}>
            <Cadre
              className={styles.portrait}
              fond="var(--color-marine)"
              rayon="1.75rem"
              revele
              bas={
                <h2 id="mot-titre" className={styles.portraitRepere}>
                  Le mot du PDG
                </h2>
              }
            >
              <Image
                src={portraitPublie?.image ?? portrait}
                alt={portraitPublie ? `Photo : ${portraitPublie.alt}` : `${pdg.nom}, président-directeur général de KAÏA, à son bureau.`}
                fill
                placeholder={(portraitPublie?.image ?? portrait).blurDataURL ? "blur" : "empty"}
                sizes="(min-width: 1600px) 600px, (min-width: 900px) 40vw, (min-width: 640px) 560px, 100vw"
                className={styles.portraitPhoto}
              />
            </Cadre>
            <div className={styles.signature}>
              <p className={styles.nom}>{pdg.nomComplet}</p>
              <p className={styles.fonction}>{pdg.fonction}</p>
              <p className={styles.ordre}>{pdg.ordre}</p>
            </div>
            <blockquote className={styles.citation}>
              {pdg.mot.map((p, i) => (
                <p key={i}>
                  {i === 0 && <span aria-hidden="true">« </span>}
                  {p}
                  {i === pdg.mot.length - 1 && <span aria-hidden="true"> »</span>}
                </p>
              ))}
            </blockquote>
            <div className={styles.profil}>
              <ul className={styles.domaines} aria-label="Ses domaines">
                {pdg.domaines.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <ul className={styles.joindre} aria-label={`Joindre ${pdg.nom}`}>
                <li>
                  <a href={`mailto:${pdg.courriel}`} className={styles.lienClair}>
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="3" />
                      <path d="m3 6 9 7 9-7" />
                    </svg>
                    {pdg.courriel}
                  </a>
                </li>
                {pdg.telephones.map((t) => (
                  <li key={t.lien}>
                    <a href={t.lien} className={styles.lienClair}>
                      <span>{t.pays}</span>
                      {t.affiche}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- 8. Les deux pays, la demande ---------- */}
        <section aria-labelledby="presence-titre" className={styles.presence}>
          <h2 id="presence-titre" className="sr-only">
            Là où nous intervenons
          </h2>
          <ul className={styles.paysListe}>
            {PRESENCE.map((p, i) => (
              <li key={p.pays} className={styles.paysLigne} data-glisse={i % 2 === 0 ? "gauche" : "droite"}>
                <span className={styles.paysNom}>{p.pays}</span>
                <span className={styles.indicatif}>{p.indicatif}</span>
              </li>
            ))}
          </ul>

          <div className={styles.appel} data-pose="" data-revele="lames">
            {/* Le brise-soleil de l'ouverture, une dernière fois : ses lames s'ouvrent sur la demande. */}
            <span className={styles.appelLames} aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className={styles.appelLame} style={{ "--i": i } as CSSProperties} />
              ))}
            </span>
            <p className={styles.appelTexte}>{textes.appel}</p>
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
      <Revelation key="/agence" />
      <FicheMotion />
      <AgenceMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
