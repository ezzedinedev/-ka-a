import { resume } from "@/lib/resume";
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
import { etapes, expertises } from "@/features/contenus/fusion";
import { lirePublications } from "@/features/contenus/publications";
import { identiteAgence, adresseAccueil } from "@/features/agence/identite-site";
import { CONSEILS } from "@/features/demande/conseils";
import { Croquis } from "@/features/expertises/croquis";
import styles from "./page.module.css";

/*
 * Page d'une prestation (cahier des charges §5.2) : couverture, descriptif, domaines, démarche et
 * bouton de demande prérempli. Les livrables validés et les références associées n'y sont pas :
 * KAÏA ne les a pas encore fournis, et le cahier interdit tout contenu non vérifié.
 *
 * Mise en scène : la photo en plein cadre, le titre posé dans une grande encoche ; un croquis au
 * trait propre au métier qui se dessine pendant que les domaines s'allument à la lecture ; la
 * feuille du formulaire où les amorces s'écrivent ; la prestation suivante en grand.
 */

// Avec cacheComponents, « dynamicParams » n'existe plus : un slug inconnu tombe sur notFound().
export function generateStaticParams() {
  return EXPERTISES.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/expertises/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = expertises(await lirePublications()).find((x) => x.slug === slug);
  if (!e) return {};
  const titre = `${e.titreRecherche} · ${identiteAgence.name}`;
  return {
    title: titre,
    description: resume(e.description),
    alternates: { canonical: `/expertises/${e.slug}` },
    openGraph: { title: titre, description: resume(e.description), images: [{ url: e.image.src }] },
  };
}

function Fleche({ taille = 18 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const numero = (i: number) => String(i + 1).padStart(2, "0");

export default async function PageExpertise({ params }: PageProps<"/expertises/[slug]">) {
  const { slug } = await params;
  const publications = await lirePublications();
  const liste = expertises(publications);
  const lesEtapes = etapes(publications);
  const e = liste.find((x) => x.slug === slug);
  if (!e) notFound();

  const rang = liste.findIndex((x) => x.slug === e.slug);
  const suivante = liste[(rang + 1) % liste.length];
  const demande = `/parlons-de-votre-projet?prestation=${e.slug}`;
  const conseils = CONSEILS[e.slug] ?? [];

  // Données structurées : le service, son fournisseur et le fil d'Ariane, sans rien d'inventé.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: e.titre,
      description: e.description,
      serviceType: e.titre,
      provider: identiteAgence,
      areaServed: [
        { "@type": "Country", name: "Côte d’Ivoire" },
        { "@type": "Country", name: "Burkina Faso" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: new URL("/", adresseAccueil).href },
        { "@type": "ListItem", position: 2, name: "Nos expertises", item: new URL("/expertises", adresseAccueil).href },
        { "@type": "ListItem", position: 3, name: e.titre, item: new URL(`/expertises/${e.slug}`, adresseAccueil).href },
      ],
    },
  ];

  return (
    <>
      <SiteNav current="/expertises" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* ---------- Premier écran : la photo en plein cadre, le titre dans l'encoche ---------- */}
        <section aria-labelledby="expertise-titre" className={styles.hero}>
          <div className={styles.heroTete}>
            <Link href="/expertises" className={styles.retour}>
              <span className={styles.retourRond} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M11.5 7h-9M6.5 3 2.5 7l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              Nos expertises
            </Link>
            <p className={styles.rang}>
              Prestation <strong>{numero(rang)}</strong> sur {numero(liste.length - 1)}
            </p>
          </div>

          <div className={styles.scene}>
            <div className={styles.sceneImage}>
              <Image
                src={e.image}
                alt={e.alt}
                fill
                priority
                fetchPriority="high"
                placeholder="blur"
                sizes="100vw"
                className={styles.photo}
                style={{ objectPosition: e.position }}
              />
            </div>
            {e.synthese && <span className={styles.synthese}>Image de synthèse</span>}
            <div className={styles.cartel}>
              <h1 id="expertise-titre" className={styles.titre}>
                <Mots texte={e.titre} delai={420} />
              </h1>
            </div>
            <div className={styles.coin}>
              <Link href={demande} className={styles.rond} aria-label={`Demander une prestation : ${e.court}`}>
                <Fleche taille={22} />
              </Link>
            </div>
          </div>

          <div className={styles.heroBas}>
            <p className={styles.chapeau}>{e.description}</p>
            <div className={styles.actions}>
              <Link href={demande} className={styles.action}>
                Demander cette prestation
                <span className={styles.pastille}>
                  <Fleche />
                </span>
              </Link>
              <a href="#couvre" className={styles.souligne}>
                Ce que couvre la prestation
                <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M7 2.5v9M3.5 8 7 11.5 10.5 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>
        </section>

        {/* ---------- Ce que couvre la prestation : le croquis et les domaines ---------- */}
        <section id="couvre" aria-labelledby="couvre-titre" className={styles.couvre}>
          <div className={styles.couvreGauche}>
            <h2 id="couvre-titre" className={styles.sectionTitre} data-revele="monte">
              Ce que couvre la prestation
            </h2>
            <Cadre className={styles.planche} fond="#fff" rayon="1.5rem" haut={<span className={styles.repere}>{e.court}</span>}>
              <Croquis slug={e.slug} className={styles.croquis} />
            </Cadre>
          </div>
          <ul className={styles.domaines}>
            <li className={styles.domainesHaut} aria-hidden="true">
              <span className={styles.filet} data-revele="trait" />
            </li>
            {e.domaines.map((d, i) => (
              <li key={d} className={styles.domaine} style={{ "--d": `${i * 70}ms` } as CSSProperties}>
                <span className={styles.domaineTexte} data-revele="monte">
                  {d}
                </span>
                <span className={styles.filet} data-revele="trait" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Dans la démarche ---------- */}
        {e.etapes && (
          <section aria-labelledby="demarche-titre" className={styles.demarche}>
            <div className={styles.demarcheTete} data-revele="monte">
              <h2 id="demarche-titre" className={styles.sectionTitre}>
                À quel moment du projet ?
              </h2>
            </div>
            {/* Le tracé file le long des étapes jusqu'à la dernière où la prestation intervient. */}
            <ol className={styles.etapes} style={{ "--jusque": (Math.max(...e.etapes) + 0.5) / lesEtapes.length } as CSSProperties}>
              <li className={styles.trace} aria-hidden="true">
                <span className={styles.traceFil} data-revele="trait" />
              </li>
              {lesEtapes.map((et, i) => {
                const ici = e.etapes?.includes(i);
                return (
                  <li
                    key={et.titre}
                    className={styles.etape}
                    data-ici={ici || undefined}
                    data-revele="monte"
                    style={{ "--d": `${200 + i * 90}ms` } as CSSProperties}
                  >
                    <span className={styles.etapeNumero}>{numero(i)}</span>
                    <h3 className={styles.etapeTitre}>{et.titre}</h3>
                    {ici && <p className={styles.etapeTexte}>{et.texte}</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* ---------- Préparer la demande : la feuille du formulaire ---------- */}
        <section aria-labelledby="preparer-titre" className={styles.preparer}>
          <div className={styles.preparerTete} data-revele="monte">
            <h2 id="preparer-titre" className={styles.sectionTitre}>
              Préparer votre demande
            </h2>
          </div>

          <div className={styles.feuilleBloc} data-revele="monte">
            <div className={styles.feuille}>
              <div className={styles.feuilleTete}>
                <span>À préciser</span>
                <span className={styles.feuillePrestation}>{e.court}</span>
              </div>
              <ul className={styles.feuilleCorps}>
                {conseils.map((c, i) => (
                  <li key={c.amorce} className={styles.ligne} style={{ "--l": i } as CSSProperties}>
                    {c.texte.replaceAll(" :", " :")}
                  </li>
                ))}
              </ul>
              <Link href={demande} className={styles.feuillePied}>
                Décrire mon projet
                <span className={styles.feuilleRond}>
                  <Fleche />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- La prestation suivante, puis toutes les autres ---------- */}
        <section aria-labelledby="suivante-titre" className={styles.suite}>
          <span className={styles.filetHaut} data-revele="trait" aria-hidden="true" />
          <Link href={`/expertises/${suivante.slug}`} className={styles.suivante}>
            <span className={styles.suivanteTexte} data-revele="monte">
              <span className={styles.suivanteRepere}>
                Prestation suivante <span className={styles.suivanteNumero}>{numero(liste.indexOf(suivante))}</span>
              </span>
              <span id="suivante-titre" className={styles.suivanteTitre}>
                {suivante.titre}
              </span>
            </span>
            <Cadre
              className={styles.suivanteVisuel}
              rayon="1.5rem"
              revele
              parallaxe
              curseur="Prestation suivante"
              delai={150}
              bas={
                <span className={styles.rondSuivant} aria-hidden="true">
                  <Fleche taille={20} />
                </span>
              }
            >
              <Image
                src={suivante.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 36vw, 100vw"
                className={styles.suivantePhoto}
                style={{ objectPosition: suivante.position }}
              />
            </Cadre>
          </Link>

          <nav aria-label="Toutes nos expertises" className={styles.toutes} data-revele="monte">
            <ol>
              {liste.map((x, i) => (
                <li key={x.slug}>
                  <Link href={`/expertises/${x.slug}`} className={styles.puce} aria-current={x.slug === e.slug ? "page" : undefined}>
                    <span className={styles.puceNumero}>{numero(i)}</span>
                    {x.court}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </section>
      </main>
      <PiedDePage />
      <Revelation key={e.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
