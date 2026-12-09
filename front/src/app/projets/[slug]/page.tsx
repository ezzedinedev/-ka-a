import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import { Projets } from "@/features/accueil/projets";
import { FADA } from "@/features/accueil/projets-data";
import { AVEC_FICHE } from "@/features/projets/projets-data";
import { projetsPublies } from "@/features/contenus/publications";
import { Visite } from "@/features/projets/visite";
import styles from "./page.module.css";

/*
 * Fiche d'un projet (cahier des charges §5.3) : la vue de couverture en plein cadre, la fiche
 * (seulement ce qu'écrivent les documents de KAÏA), la visite des vues au défilement, puis la
 * demande et les autres projets. Pas d'année, de surface ni de montant : KAÏA ne les a pas donnés.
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
    title: `${p.titre} · Nos projets · KAÏA`,
    description: p.description,
    alternates: { canonical: `/projets/${p.slug}` },
    openGraph: { title: `${p.titre} · KAÏA`, description: p.description, images: [{ url: p.vues[p.couverture].image.src }] },
  };
}

function Fleche({ taille = 18, bas = false }: { taille?: number; bas?: boolean }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 14 14" fill="none" aria-hidden="true" style={bas ? { rotate: "135deg" } : undefined}>
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const enLettres = ["zéro", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];

export default async function PageProjet({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const projets = await projetsPublies();
  const p = projets.find((projet) => projet.aUneFiche && projet.slug === slug);
  if (!p) notFound();

  const couverture = p.vues[p.couverture];
  const prestations = EXPERTISES.filter((e) => p.expertises?.includes(e.slug));
  const demande = `/parlons-de-votre-projet${prestations[0] ? `?prestation=${prestations[0].slug}` : ""}`;
  const nombre = enLettres[p.vues.length] ?? String(p.vues.length);
  const recit = p.recit ?? [];
  const faits = p.fiche.length > 0 || prestations.length > 0;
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
      image: p.vues.map((v) => v.image.src),
      ...(p.lieu && { contentLocation: { "@type": "Place", name: p.lieu } }),
      ...(p.concepteurs && { creator: p.concepteurs.map((name) => ({ "@type": "Organization", name })) }),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: "/" },
        { "@type": "ListItem", position: 2, name: "Nos projets", item: "/projets" },
        { "@type": "ListItem", position: 3, name: p.titre, item: `/projets/${p.slug}` },
      ],
    },
  ];

  // La visite à plat : repli de la salle 3D sans WebGL, et visite des projets qui n'ont pas de salle.
  const visitePlate = (
    <section id="visite" aria-labelledby="visite-titre" className={styles.visite}>
      <div className={styles.visiteTete}>
        <h2 id="visite-titre" className={styles.sectionTitre} data-revele="monte">
          {p.photos ? `Le chantier, en ${nombre} photos` : `La visite, en ${nombre} vues`}
        </h2>
        <p className={styles.sectionChapeau} data-revele="monte">
          {p.photos ? "Faites défiler : avant les travaux, puis après." : "Faites défiler : les vues se succèdent dans l’ordre d’une visite."}
        </p>
      </div>
      <Visite vues={p.vues} chapitres={p.chapitres} />
      <p className={styles.mention}>
        {p.etat && `Projet ${p.etat.toLowerCase()}. `}
        {p.photos ? "Photos prises sur le chantier, avant et après les travaux" : "Toutes les vues sont des images de synthèse"}
        {!p.photos && p.concepteurs && ` ; conception : ${p.concepteurs.join(" et ")}`}.
      </p>
    </section>
  );

  return (
    <>
      <SiteNav current="/projets" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* ---------- Premier écran : la vue de couverture en plein cadre ---------- */}
        <section aria-labelledby="projet-titre" className={styles.hero}>
          <div className={styles.heroTete}>
            <nav aria-label="Fil d’Ariane" className={styles.ariane}>
              <ol>
                <li>
                  <Link href="/">Accueil</Link>
                </li>
                <li>
                  <Link href="/projets">Nos projets</Link>
                </li>
                <li aria-current="page">{p.titre}</li>
              </ol>
            </nav>
            <p className={styles.etat}>
              {p.etat && <span className={styles.etatPoint}>{p.etat}</span>}
              {p.pays && <span>{p.pays}</span>}
            </p>
          </div>

          <div className={styles.scene}>
            <div className={styles.sceneImage}>
              <Image src={couverture.image} alt={couverture.alt} fill priority placeholder="blur" sizes="100vw" className={styles.photo} />
            </div>
            {!p.photos && <span className={styles.synthese}>Image de synthèse</span>}
            <div className={styles.cartel}>
              <h1 id="projet-titre" className={styles.titre}>
                <Mots texte={p.titre} delai={420} />
              </h1>
            </div>
            <div className={styles.coin}>
              <a href="#visite" className={styles.rond} aria-label={`Parcourir les ${p.vues.length} vues du projet`}>
                <Fleche taille={22} bas />
              </a>
            </div>
          </div>

          <div className={styles.heroBas}>
            <p className={styles.chapeau}>{p.description}</p>
            <a href="#visite" className={styles.souligne}>
              Parcourir les {nombre} {p.photos ? "photos" : "vues"}
            </a>
          </div>
        </section>

        {/* ---------- La fiche ---------- */}
        {(recit.length > 0 || faits) && (
          <section aria-labelledby="fiche-titre" className={styles.fiche}>
            <h2 id="fiche-titre" className={styles.ficheTitre} data-revele="monte">
              Le projet
            </h2>
            <div className={styles.ficheCorps}>
              {recit.length > 0 && (
                <div className={styles.recit}>
                  {recit.map((paragraphe, i) => (
                    <p key={i} className={i === 0 ? styles.recitTete : undefined} data-revele="monte" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
                      {paragraphe}
                    </p>
                  ))}
                </div>
              )}
              {faits && (
                <dl className={styles.ficheListe}>
                  {p.fiche.map((f, i) => (
                    <div key={f.terme} className={styles.ficheLigne} style={{ "--d": `${i * 90}ms` } as CSSProperties}>
                      <span className={styles.filet} data-revele="trait" aria-hidden="true" />
                      <dt data-revele="monte">{f.terme}</dt>
                      <dd data-revele="monte">{f.valeur}</dd>
                    </div>
                  ))}
                  {prestations.length > 0 && (
                    <div className={styles.ficheLigne} style={{ "--d": `${p.fiche.length * 90}ms` } as CSSProperties}>
                      <span className={styles.filet} data-revele="trait" aria-hidden="true" />
                      <dt data-revele="monte">Prestation de KAÏA</dt>
                      <dd data-revele="monte">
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
              )}
            </div>
          </section>
        )}

        {/*
          ---------- La visite ----------
          La salle 3D de l'accueil (les rendus accrochés en hémicycle, la caméra qui tourne au
          défilement) ; sans WebGL, la projection à plat, puis les vues empilées sans script.
        */}
        {p.slug === FADA.slug ? (
          <Projets
            id="visite"
            titre={`La visite, en ${nombre} vues`}
            chapeau="Faites défiler : la salle tourne d’une vue à l’autre."
            surFiche
            repli={visitePlate}
          />
        ) : (
          visitePlate
        )}

        {/* ---------- Votre projet ---------- */}
        <section aria-labelledby="votre-titre" className={styles.votre}>
          <div className={styles.votreCarte} data-revele="monte">
            <h2 id="votre-titre" className={styles.votreTitre}>
              Un projet à nous confier ?
            </h2>
            <p className={styles.votreTexte}>Décrivez-le en quelques lignes : nous vous répondons avec l’accompagnement adapté.</p>
            <Link href={demande} className={styles.actionClaire}>
              Parlons de votre projet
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
                <span id="suite-titre" className={styles.suivanteTitre}>
                  {autre.titre}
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
