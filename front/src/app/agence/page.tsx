import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { type CSSProperties, Fragment } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { COORDONNEES } from "@/features/accueil/coordonnees";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import { VUES as VUES_FADA } from "@/features/accueil/projets-data";
import { AgenceMotion } from "@/features/agence/agence-motion";
import { CONVICTION, DIRECTEUR, ENGAGEMENTS, HISTOIRE, PRESENCE } from "@/features/agence/agence-data";
import { Metiers } from "@/features/agence/metiers";
import { Recit } from "@/features/agence/recit";
import { Terrain } from "@/features/agence/terrain";
import { lirePublications, projetsPublies } from "@/features/contenus/publications";
import { FicheMotion } from "@/features/projets/fiche-motion";
import equipe from "../../../public/images/accueil/equipe-chantier.jpg";
import esquisse from "../../../public/images/accueil/esquisse.jpg";
import releves from "../../../public/images/accueil/suivi-releves.jpg";
import portrait from "../../../public/images/agence/directeur.jpg";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "L’agence · KAÏA",
  description:
    "KAÏA, agence d’architecture et d’ingénierie en Côte d’Ivoire et au Burkina Faso : sa conviction, son histoire, ses huit métiers, ses chantiers, ses engagements et le mot de son directeur général, Léonce L. K. Bonego.",
  alternates: { canonical: "/agence" },
};

/** Les projets montrés « sur le terrain » : des deux pays, les chantiers livrés d'abord. */
const TERRAIN = ["epp-abia-koumassi", "chefferie-abia-koumassi", "hotel-akwaba", "aerogare-fada-ngourma", "ursa", "centre-basket-ouagadougou"];

/** Une image par chapitre de l'histoire (sources : docs/sources-photos.md). */
const IMAGES_HISTOIRE = [
  { image: esquisse, alt: "Photo : un architecte dessine à la main l’esquisse d’une maison.", synthese: false },
  { image: releves, alt: "Photo : des mains annotent un carnet au milieu de plans et de photos de chantier.", synthese: false },
  { image: VUES_FADA[0].image, alt: VUES_FADA[0].alt, synthese: true },
];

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

/** Un paragraphe qui s'allume mot à mot au rythme du défilement (FicheMotion, data-allume). */
function Allume({ texte, pastilles = [] }: { texte: string; pastilles?: readonly { apres: number; image: StaticImageData }[] }) {
  const mots = texte.split(" ");
  return mots.map((m, i) => {
    const pastille = pastilles.find((p) => p.apres === i);
    return (
      <Fragment key={i}>
        <span data-mot="">{m}</span>
        {pastille && (
          <>
            {" "}
            <span className={styles.pastilleImage} data-pastille-image="" aria-hidden="true">
              <Image src={pastille.image} alt="" fill sizes="16rem" className={styles.pastillePhoto} />
            </span>
          </>
        )}
        {i < mots.length - 1 && " "}
      </Fragment>
    );
  });
}

/** Le titre du premier écran : ses mots montent au chargement (globals.css, « mots »), les deux pays en bleu. */
const TITRE: readonly (readonly [string, boolean])[] = [
  ["Architecture", false],
  ["et", false],
  ["ingénierie,", false],
  ["en", false],
  ["Côte d’Ivoire", true],
  ["et", false],
  ["au", false],
  ["Burkina Faso.", true],
];

/**
 * « L'agence » (cahier des charges §3.2) :
 * 1. l'ouverture : la photo de l'équipe se découvre derrière des lames de brise-soleil qui pivotent ;
 * 2. la conviction, en très grand, qui s'allume mot à mot au défilement ;
 * 3. l'histoire, trois chapitres : l'image reste à l'écran et change à chaque chapitre ;
 * 4. les huit métiers, en liste typographique : la photo du métier suit la souris ;
 * 5. le mot du directeur général, sur marine ;
 * 6. sur le terrain : des projets réels défilent à l'horizontale pendant qu'on descend ;
 * 7. les engagements, numérotés, dont les filets se tirent ;
 * 8. les deux pays qui glissent en sens contraires, et la demande.
 * Textes : features/agence/agence-data.ts (à faire valider par KAÏA). Le parcours de M. Bonego
 * viendra dans la section 5 quand il l'aura transmis : rien n'y est écrit d'ici là.
 * Mode doux : tout est lisible et fixe, aucun état de départ n'est écrit côté serveur.
 */
export default async function Agence() {
  const [publications, projets] = await Promise.all([lirePublications(), projetsPublies()]);
  const histoire = HISTOIRE.map((chapitre, i) => ({ ...chapitre, ...publications[`histoire-${i + 1}`], ...IMAGES_HISTOIRE[i] }));
  const engagements = ENGAGEMENTS.map((engagement, i) => publications[`engagement-${i + 1}`] ?? engagement);
  const terrain = TERRAIN.flatMap((slug) => {
    const p = projets.find((projet) => projet.slug === slug && projet.aUneFiche);
    const vue = p?.vues[p.couverture];
    if (!p || !vue) return [];
    return [{ slug: p.slug, titre: p.titre, lieu: p.lieu ?? p.pays ?? "", etat: p.etat ?? "", image: vue.image, alt: vue.alt, synthese: !p.photos }];
  });
  // Deux vraies photos de chantiers livrés, glissées dans la phrase de la conviction.
  const pastilles = ["epp-abia-koumassi", "chefferie-abia-koumassi"].flatMap((slug, k) => {
    const p = projets.find((projet) => projet.slug === slug);
    const vue = p?.vues[p.couverture];
    return vue ? [{ apres: k === 0 ? 1 : 3, image: vue.image }] : [];
  });
  const metiers = EXPERTISES.map((e) => ({ slug: e.slug, court: e.court, titre: e.titre, image: e.image, alt: e.alt, position: e.position }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "KAÏA",
    slogan: COORDONNEES.slogan,
    email: COORDONNEES.courriel,
    areaServed: PRESENCE.map((p) => ({ "@type": "Country", name: p.pays })),
    employee: { "@type": "Person", name: DIRECTEUR.nom, jobTitle: DIRECTEUR.fonction, email: DIRECTEUR.courriel, image: portrait.src },
  };

  return (
    <>
      <SiteNav current="/agence" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* ---------- 1. L'ouverture ---------- */}
        <section aria-labelledby="agence-titre" className={styles.ouverture} data-ouverture="">
          <div className={styles.scene}>
            <Cadre
              className={styles.ouvertureCadre}
              fond="#fff"
              rayon="2rem"
              haut={
                <span className={styles.repere}>
                  <span className={styles.point} aria-hidden="true" />
                  L’agence KAÏA
                </span>
              }
              bas={
                <a href="#mot-du-directeur" className={styles.versMot}>
                  Le mot du directeur
                  <span className={styles.versMotRond} aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M7 2.5v9M3 7.5l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </a>
              }
            >
              <Image
                src={equipe}
                alt="Photo : l’équipe KAÏA en casques et gilets aux couleurs de l’agence, sur un chantier en cours."
                fill
                priority
                placeholder="blur"
                sizes="100vw"
                className={styles.ouverturePhoto}
                data-ouverture-photo=""
              />
              <span className={styles.voile} aria-hidden="true" />
              <div className={styles.ouvertureTete} data-ouverture-texte="">
                <h1 id="agence-titre" className={styles.titre}>
                  {TITRE.map(([mot, accent], i) => (
                    <Fragment key={i}>
                      <span className="mots-mot">
                        <span className={accent ? styles.accent : undefined} style={{ "--i": i, "--d": "900ms" } as CSSProperties}>
                          {mot}
                        </span>
                      </span>
                      {i < TITRE.length - 1 && " "}
                    </Fragment>
                  ))}
                </h1>
                <div className={styles.ouvertureCote}>
                  <p className={styles.devise}>{COORDONNEES.slogan}</p>
                  <p className={styles.ouvertureTexte}>{CONVICTION.suite}</p>
                </div>
              </div>
              {/* Les lames du brise-soleil : elles pivotent une à une au chargement et laissent voir l'équipe. */}
              <span className={styles.lames} aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className={styles.lame} style={{ "--i": i } as CSSProperties} />
                ))}
              </span>
            </Cadre>
          </div>
        </section>

        {/* ---------- 2. La conviction ---------- */}
        <section aria-labelledby="conviction-titre" className={styles.conviction}>
          <h2 id="conviction-titre" className={styles.etiquette}>
            Notre conviction
          </h2>
          <p className={styles.convictionPhrase} data-allume="">
            <Allume texte={CONVICTION.phrase} pastilles={pastilles} />
          </p>
          <div className={styles.convictionPied}>
            <p className={styles.convictionSuite}>{CONVICTION.suite}</p>
            <ul className={styles.convictionPays} aria-label="Nos deux pays">
              {PRESENCE.map((p) => (
                <li key={p.pays}>
                  <span className={styles.paysPoint} aria-hidden="true" />
                  {p.pays}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- 3. L'histoire ---------- */}
        <section aria-labelledby="histoire-titre" className={styles.histoire}>
          <div className={styles.entete}>
            <p className={styles.etiquette}>Notre histoire</p>
            <h2 id="histoire-titre" className={styles.sectionTitre} data-titre="">
              <Titre texte="D’une idée à deux pays" />
            </h2>
          </div>
          <Recit chapitres={histoire} />
        </section>

        {/* ---------- 4. Les huit métiers ---------- */}
        <section aria-labelledby="metiers-titre" className={styles.metiers}>
          <div className={styles.entete}>
            <p className={styles.etiquette}>Nos métiers</p>
            <h2 id="metiers-titre" className={styles.sectionTitre} data-titre="">
              <Titre texte="Huit métiers, un seul interlocuteur" />
            </h2>
            <p className={styles.chapeau}>Chacun a sa page : ce qu’il couvre, et comment il s’articule avec les autres.</p>
          </div>
          <Metiers metiers={metiers} />
        </section>

        {/* ---------- 5. Le mot du directeur général ---------- */}
        <section id="mot-du-directeur" aria-labelledby="mot-titre" className={styles.mot}>
          <div className={styles.motGrille}>
            <div className={styles.motPortrait}>
              <Cadre
                className={styles.portrait}
                fond="var(--color-marine)"
                rayon="2rem"
                revele
                parallaxe
                bas={<span className={styles.portraitRepere}>Directeur général</span>}
              >
                <Image
                  src={portrait}
                  alt={`Photo : ${DIRECTEUR.nom}, directeur général de KAÏA, à son bureau.`}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className={styles.portraitPhoto}
                />
              </Cadre>
            </div>

            <div className={styles.motTexte}>
              <h2 id="mot-titre" className={styles.etiquetteClaire}>
                Le mot du directeur général
              </h2>
              <blockquote className={styles.citation}>
                {DIRECTEUR.mot.map((p, i) =>
                  i === 0 ? (
                    <p key={i} className={styles.motPremier} data-allume="">
                      <span className={styles.guillemet} aria-hidden="true">
                        «
                      </span>
                      <Allume texte={p} />
                    </p>
                  ) : (
                    <p key={i} className={styles.motSuite}>
                      {p}
                    </p>
                  ),
                )}
              </blockquote>

              <div className={styles.signature} data-fiche="">
                <p className={styles.nom} data-fait="">
                  {DIRECTEUR.nom}
                </p>
                <p className={styles.fonction} data-fait="">
                  {DIRECTEUR.fonction}
                  <br />
                  {DIRECTEUR.ordre}
                </p>
                <span className={styles.filetClair} data-filet="" aria-hidden="true" />
                <ul className={styles.domaines} aria-label="Ses domaines" data-fait="">
                  {DIRECTEUR.domaines.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <ul className={styles.joindre} aria-label={`Joindre ${DIRECTEUR.nom}`} data-fait="">
                  <li>
                    <a href={`mailto:${DIRECTEUR.courriel}`} className={styles.lienClair}>
                      {DIRECTEUR.courriel}
                    </a>
                  </li>
                  {DIRECTEUR.telephones.map((t) => (
                    <li key={t.lien}>
                      <a href={t.lien} className={styles.lienClair} aria-label={`${t.affiche}, ${t.pays}`}>
                        {t.affiche}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- 6. Sur le terrain ---------- */}
        {terrain.length > 0 && (
          <Terrain
            projets={terrain}
            tete={
              <>
                <p className={styles.etiquette}>Sur le terrain</p>
                <h2 id="terrain-titre" className={styles.sectionTitre} data-titre="">
                  <Titre texte="Des chantiers, des deux côtés" />
                </h2>
                <p className={styles.chapeau}>Une sélection : des chantiers livrés, d’autres en cours, d’autres encore à l’étude.</p>
                <Link href="/projets" className={styles.lienFleche}>
                  Voir nos projets
                  <Fleche />
                </Link>
              </>
            }
          />
        )}

        {/* ---------- 7. Les engagements ---------- */}
        <section aria-labelledby="engagements-titre" className={styles.engagements}>
          <div className={styles.entete}>
            <p className={styles.etiquette}>Nos engagements</p>
            <h2 id="engagements-titre" className={styles.sectionTitre} data-titre="">
              <Titre texte="Ce que vous pouvez attendre de nous" />
            </h2>
          </div>
          <ol className={styles.engagementsListe} data-fiche="">
            {engagements.map((e, i) => (
              <li key={e.titre} className={styles.engagement} data-fait="">
                <span className={styles.filet} data-filet="" aria-hidden="true" />
                <span className={styles.engagementNumero} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.engagementTitre}>{e.titre}</h3>
                <p className={styles.engagementTexte}>{e.texte}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- 8. Les deux pays, la demande ---------- */}
        <section aria-labelledby="presence-titre" className={styles.presence}>
          <h2 id="presence-titre" className={styles.etiquette}>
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

          <div className={styles.appel} data-pose="">
            <p className={styles.appelSurtitre}>Côte d’Ivoire · Burkina Faso</p>
            <p className={styles.appelTexte}>Un projet à nous confier ?</p>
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
