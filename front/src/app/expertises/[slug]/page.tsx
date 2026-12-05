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
import { ETAPES } from "@/features/accueil/demarche-data";
import { EXPERTISES, trouverExpertise } from "@/features/accueil/expertises-data";
import { CONSEILS } from "@/features/demande/conseils";
import styles from "./page.module.css";

/*
 * Page d'une prestation (cahier des charges §5.2) : couverture, descriptif, domaines, démarche et
 * bouton de demande prérempli. Les livrables validés et les références associées n'y sont pas :
 * KAÏA ne les a pas encore fournis, et le cahier interdit tout contenu non vérifié.
 */

// Avec cacheComponents, « dynamicParams » n'existe plus : un slug inconnu tombe sur notFound().
export function generateStaticParams() {
  return EXPERTISES.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/expertises/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = trouverExpertise(slug);
  if (!e) return {};
  return {
    title: `${e.titre} · KAÏA`,
    description: e.description,
    alternates: { canonical: `/expertises/${e.slug}` },
    openGraph: {
      title: `${e.titre} · KAÏA`,
      description: e.description,
      images: [{ url: e.image.src }],
    },
  };
}

function Fleche({ taille = 18 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function PageExpertise({ params }: PageProps<"/expertises/[slug]">) {
  const { slug } = await params;
  const e = trouverExpertise(slug);
  if (!e) notFound();

  const rang = EXPERTISES.findIndex((x) => x.slug === e.slug);
  const demande = `/parlons-de-votre-projet?prestation=${e.slug}`;
  const conseils = CONSEILS[e.slug] ?? [];
  const autres = [...EXPERTISES.slice(rang + 1), ...EXPERTISES.slice(0, rang)];

  // Données structurées : le service, son fournisseur et le fil d'Ariane, sans rien d'inventé.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: e.titre,
      description: e.description,
      serviceType: e.titre,
      provider: { "@type": "Organization", name: "KAÏA" },
      areaServed: [
        { "@type": "Country", name: "Côte d’Ivoire" },
        { "@type": "Country", name: "Burkina Faso" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: "/" },
        {
          "@type": "ListItem",
          position: 2,
          name: "Nos expertises",
          item: "/expertises",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: e.titre,
          item: `/expertises/${e.slug}`,
        },
      ],
    },
  ];

  return (
    <>
      <SiteNav current="/expertises" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* ---------- Premier écran ---------- */}
        <section aria-labelledby="expertise-titre" className={styles.hero}>
          <div className={styles.texte}>
            <nav aria-label="Fil d’Ariane" className={styles.ariane}>
              <ol>
                <li>
                  <Link href="/">Accueil</Link>
                </li>
                <li>
                  <Link href="/expertises">Nos expertises</Link>
                </li>
                <li aria-current="page">{e.court}</li>
              </ol>
            </nav>
            <p className={styles.rang}>
              Prestation {rang + 1} sur {EXPERTISES.length}
            </p>
            <h1 id="expertise-titre" className={styles.titre}>
              <Mots texte={e.titre} delai={160} />
            </h1>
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
              </a>
            </div>
          </div>

          <Cadre
            className={styles.visuel}
            haut={<span className={styles.repere}>{e.court}</span>}
            bas={
              <Link href={demande} className={styles.rond} aria-label={`Demander une prestation : ${e.court}`}>
                <Fleche taille={20} />
              </Link>
            }
          >
            <Image
              src={e.image}
              alt={e.alt}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={styles.photo}
              style={{ objectPosition: e.position }}
            />
            {e.synthese && <span className={styles.synthese}>Image de synthèse</span>}
          </Cadre>
        </section>

        {/* ---------- Ce que couvre la prestation ---------- */}
        <section id="couvre" aria-labelledby="couvre-titre" className={styles.couvre}>
          <h2 id="couvre-titre" className={styles.sectionTitre} data-revele="monte">
            Ce que couvre la prestation
          </h2>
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
                Où elle intervient dans votre projet
              </h2>
              <p className={styles.sectionChapeau}>
                Les cinq temps d’un projet avec KAÏA. {e.court} intervient {e.etapes.length > 1 ? "aux étapes signalées" : "à l’étape signalée"}.
              </p>
            </div>
            {/* Le tracé file le long des étapes jusqu'à la dernière où la prestation intervient. */}
            <ol
              className={styles.etapes}
              style={
                {
                  "--jusque": (Math.max(...e.etapes) + 0.5) / ETAPES.length,
                } as CSSProperties
              }
            >
              <li className={styles.trace} aria-hidden="true">
                <span className={styles.traceFil} data-revele="trait" />
              </li>
              {ETAPES.map((et, i) => {
                const ici = e.etapes?.includes(i);
                return (
                  <li
                    key={et.titre}
                    className={styles.etape}
                    data-ici={ici || undefined}
                    data-revele="monte"
                    style={{ "--d": `${200 + i * 90}ms` } as CSSProperties}
                  >
                    <span className={styles.etapeNumero}>{String(i + 1).padStart(2, "0")}</span>
                    <h3 className={styles.etapeTitre}>{et.titre}</h3>
                    <p className={styles.etapeTexte}>{et.texte}</p>
                    {ici && <p className={styles.etapeIci}>{e.court} intervient ici</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* ---------- Préparer la demande ---------- */}
        <section aria-labelledby="preparer-titre" className={styles.preparer}>
          <div className={styles.preparerTete} data-revele="monte">
            <h2 id="preparer-titre" className={styles.sectionTitre}>
              Pour préparer votre demande
            </h2>
            <p className={styles.sectionChapeau}>Trois points qui nous aident à vous répondre juste. Vous les préciserez dans le formulaire.</p>
          </div>
          <ul className={styles.conseils}>
            {conseils.map((c, i) => (
              <li key={c.amorce} className={styles.conseil} data-revele="monte" style={{ "--d": `${120 + i * 90}ms` } as CSSProperties}>
                <span className={styles.conseilIcone} aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
                {c.texte}
              </li>
            ))}
          </ul>
          <div className={styles.preparerAction} data-revele="monte">
            <Link href={demande} className={styles.action}>
              Décrire mon projet
              <span className={styles.pastille}>
                <Fleche />
              </span>
            </Link>
          </div>
        </section>

        {/* ---------- Les autres expertises ---------- */}
        <section aria-labelledby="autres-titre" className={styles.autres}>
          <span className={styles.filetAutres} data-revele="trait" aria-hidden="true" />
          <div className={styles.autresTete} data-revele="monte">
            <h2 id="autres-titre" className={styles.sectionTitre}>
              Nos autres expertises
            </h2>
            <Link href="/expertises" className={styles.souligne}>
              Toutes nos expertises
            </Link>
          </div>
          <ul className={styles.autresListe}>
            {autres.map((x, i) => (
              <li key={x.slug} data-revele="monte" style={{ "--d": `${i * 60}ms` } as CSSProperties}>
                <Link href={`/expertises/${x.slug}`} className={styles.autre}>
                  <span className={styles.autreImage}>
                    <Image src={x.image} alt="" fill sizes="(min-width: 1024px) 14vw, 40vw" style={{ objectPosition: x.position }} />
                  </span>
                  <span className={styles.autreNom}>{x.court}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <PiedDePage />
      <Revelation key={e.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
