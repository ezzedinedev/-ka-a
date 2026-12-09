import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { COORDONNEES } from "@/features/accueil/coordonnees";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import { CONVICTION, DIRECTEUR, ENGAGEMENTS, HISTOIRE, PRESENCE } from "@/features/agence/agence-data";
import { Ouverture } from "@/features/agence/ouverture";
import { Pile } from "@/features/agence/pile";
import { lirePublications } from "@/features/contenus/publications";
import { Croquis } from "@/features/expertises/croquis";
import equipe from "../../../public/images/accueil/equipe-chantier.jpg";
import portrait from "../../../public/images/agence/directeur.jpg";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "L’agence · KAÏA",
  description:
    "KAÏA, agence d’architecture et d’ingénierie en Côte d’Ivoire et au Burkina Faso : sa conviction, son histoire, ses engagements et le mot de son directeur général, Léonce L. K. Bonego.",
  alternates: { canonical: "/agence" },
};

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * « L'agence » (cahier des charges §3.2).
 * 1. L'ouverture : l'équipe sur le chantier sort de son cadre, la devise s'allume par-dessus.
 * 2. L'histoire en trois planches, chacune avec son croquis qui se dessine.
 * 3. Le mot du directeur général, sur bleu nuit : le portrait reste, le paragraphe lu s'éclaire.
 * 4. Les engagements, en cartes qui s'empilent au défilement.
 * 5. Les deux pays, les huit métiers, la demande.
 * Textes : features/agence/agence-data.ts (à faire valider par KAÏA).
 */
export default async function Agence() {
  const publications = await lirePublications();
  const histoire = HISTOIRE.map((chapitre, i) => ({ ...chapitre, ...publications[`histoire-${i + 1}`] }));
  const engagements = ENGAGEMENTS.map((engagement, i) => publications[`engagement-${i + 1}`] ?? engagement);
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
        <Ouverture
          image={equipe}
          alt="L’équipe KAÏA en casques et gilets aux couleurs de l’agence, sur un chantier en cours."
          titre={<Mots texte="L’agence" delai={250} />}
          devise={COORDONNEES.slogan}
          suite={CONVICTION.suite}
        />

        {/* ---------- L'histoire, en trois planches ---------- */}
        <section aria-labelledby="histoire-titre" className={styles.histoire}>
          <div className={styles.tete}>
            <h2 id="histoire-titre" className={styles.sectionTitre} data-revele="monte">
              Notre histoire
            </h2>
            <p className={styles.sectionChapeau} data-revele="monte">
              {CONVICTION.phrase}
            </p>
          </div>
          <ol className={styles.planches}>
            {histoire.map((c, i) => (
              <li key={c.titre} className={styles.planche} style={{ "--d": `${i * 120}ms` } as CSSProperties}>
                <Cadre
                  className={styles.dessin}
                  fond="#fff"
                  rayon="1.5rem"
                  revele
                  delai={i * 120}
                  haut={<span className={styles.chapitreRepere}>{c.repere}</span>}
                >
                  <div className={styles.dessinFond}>
                    <Croquis slug={c.croquis} className={styles.croquis} />
                  </div>
                </Cadre>
                <h3 className={styles.chapitreTitre} data-revele="monte">
                  {c.titre}
                </h3>
                <p className={styles.chapitreTexte} data-revele="monte">
                  {c.texte}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Le mot du directeur général ---------- */}
        <section id="mot-du-directeur" aria-labelledby="mot-titre" className={styles.mot}>
          <div className={styles.motGrille}>
            <div className={styles.motPortrait}>
              <Cadre
                className={styles.portrait}
                fond="var(--color-kaia-bleu-nuit)"
                rayon="1.75rem"
                revele
                parallaxe
                bas={
                  <span className={styles.pastilleTitre} aria-hidden="true">
                    Directeur général
                  </span>
                }
              >
                <Image
                  src={portrait}
                  alt={`${DIRECTEUR.nom}, directeur général de KAÏA, à son bureau.`}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 36vw, 100vw"
                  className={styles.portraitPhoto}
                />
              </Cadre>
            </div>

            <div className={styles.motTexte}>
              <h2 id="mot-titre" className={styles.motRepere} data-revele="monte">
                Le mot du directeur général
              </h2>
              <span className={styles.guillemet} aria-hidden="true">
                «
              </span>
              <blockquote className={styles.citation}>
                {DIRECTEUR.mot.map((p, i) => (
                  <p key={i} className={i === 0 ? styles.motPremier : styles.motSuite}>
                    {p}
                  </p>
                ))}
              </blockquote>

              <div className={styles.signature} data-revele="monte">
                <p className={styles.nom}>{DIRECTEUR.nom}</p>
                <p className={styles.fonction}>
                  {DIRECTEUR.fonction}
                  <br />
                  {DIRECTEUR.ordre}
                </p>
                <ul className={styles.domaines} aria-label="Ses domaines">
                  {DIRECTEUR.domaines.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <ul className={styles.joindre} aria-label={`Joindre ${DIRECTEUR.nom}`}>
                  <li>
                    <a href={`mailto:${DIRECTEUR.courriel}`} className={styles.lien}>
                      {DIRECTEUR.courriel}
                    </a>
                  </li>
                  {DIRECTEUR.telephones.map((t) => (
                    <li key={t.lien}>
                      <a href={t.lien} className={styles.lien} aria-label={`${t.affiche}, ${t.pays}`}>
                        {t.affiche}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Les engagements, en cartes qui s'empilent ---------- */}
        <section aria-labelledby="engagements-titre" className={styles.engagements}>
          <div className={styles.tete}>
            <h2 id="engagements-titre" className={styles.sectionTitre} data-revele="monte">
              Nos engagements
            </h2>
            <p className={styles.sectionChapeau} data-revele="monte">
              Ce que vous pouvez attendre de nous, quel que soit le projet.
            </p>
          </div>
          <Pile className={styles.pile}>
            {engagements.map((e, i) => (
              <li key={e.titre} className={styles.carte} data-ton={i} style={{ "--i": i } as CSSProperties}>
                <h3 className={styles.carteTitre}>{e.titre}</h3>
                <Croquis slug={ENGAGEMENTS[i]?.croquis ?? ""} className={styles.carteCroquis} />
                <p className={styles.carteTexte}>{e.texte}</p>
              </li>
            ))}
          </Pile>
        </section>

        {/* ---------- Deux pays, les métiers, la demande ---------- */}
        <section aria-labelledby="presence-titre" className={styles.presence}>
          <h2 id="presence-titre" className={styles.repere} data-revele="monte">
            Là où nous intervenons
          </h2>
          <ul className={styles.pays}>
            {PRESENCE.map((p, i) => (
              <li key={p.pays} className={styles.paysLigne} data-revele="monte" style={{ "--d": `${i * 120}ms` } as CSSProperties}>
                <span className={styles.paysNom}>{p.pays}</span>
                <span className={styles.indicatif}>{p.indicatif}</span>
              </li>
            ))}
          </ul>

          <div className={styles.appel} data-revele="monte">
            <div className={styles.appelHaut}>
              <p className={styles.appelTexte}>Un projet à nous confier ?</p>
              <Link href="/parlons-de-votre-projet" className={styles.action}>
                Parlons de votre projet
                <span className={styles.pastille}>
                  <Fleche />
                </span>
              </Link>
            </div>
            <ul className={styles.puces} aria-label="Nos huit métiers">
              {EXPERTISES.map((e) => (
                <li key={e.slug}>
                  <Link href={`/expertises/${e.slug}`} className={styles.puce}>
                    {e.court}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <PiedDePage />
      <Revelation key="/agence" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
