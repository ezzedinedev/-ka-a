import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { COORDONNEES } from "@/features/accueil/coordonnees";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import styles from "./pied-de-page.module.css";

/* Mêmes pages que la navigation principale. Hors accueil, elles restent à construire. */
const SITE = [
  { href: "/", label: "Accueil" },
  { href: "/agence", label: "L’agence" },
  { href: "/projets", label: "Nos projets" },
  { href: "/parlons-de-votre-projet", label: "Parlons de votre projet" },
  { href: "/espace-client", label: "Espace client" },
] as const;

const MOTS = COORDONNEES.slogan.split(" ");

/** L'année du copyright, calculée au prérendu et gardée en cache (Next.js refuse une date nue). */
async function annee() {
  "use cache";
  return new Date().getFullYear();
}

function Fleche({ haut = false }: { haut?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true" className={haut ? styles.versHaut : undefined}>
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Pied de page commun, sur le bleu de KAÏA. La phrase de l'agence s'y construit mot par mot,
 * comme des assises posées l'une après l'autre, quand on arrive au bas de la page.
 * Les réseaux sociaux n'y figurent pas encore : leurs adresses ne sont pas connues (coordonnees.ts).
 */
export async function PiedDePage() {
  return (
    <footer className={styles.pied}>
      <div className={styles.tete}>
        <Link href="/" className={styles.marque} aria-label="KAÏA, retour à l’accueil">
          {/* Le logo est posé tel quel sur une plaque blanche : ses couleurs ne se lisent pas sur le bleu. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- logo vectoriel fourni par KAÏA */}
          <img src="/marque/kaia-logo.svg" alt="" width={1293} height={1102} className={styles.logo} />
        </Link>
        <a href="#contenu" className={styles.haut}>
          <span className={styles.hautTexte}>Haut de page</span>
          <span className={styles.rond}>
            <Fleche haut />
          </span>
        </a>
      </div>

      <p className={styles.slogan}>
        <span className="sr-only">{COORDONNEES.slogan}</span>
        {MOTS.map((m, i) => (
          <Fragment key={i}>
            <span aria-hidden="true" className={styles.mot} style={{ "--i": i } as CSSProperties}>
              <span>{m}</span>
            </span>{" "}
          </Fragment>
        ))}
      </p>
      <div className={styles.sol} aria-hidden="true" />

      <div className={styles.grille}>
        <div className={styles.joindre}>
          <h2 className={styles.intitule}>Nous joindre</h2>
          <ul className={styles.contacts}>
            <li>
              <a href={COORDONNEES.telephone.lien} className={styles.contact}>
                {COORDONNEES.telephone.affiche}
                <Fleche />
              </a>
            </li>
            <li>
              <a href={`mailto:${COORDONNEES.courriel}`} className={styles.contact}>
                {COORDONNEES.courriel}
                <Fleche />
              </a>
            </li>
            <li>
              <a href={COORDONNEES.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.contact}>
                WhatsApp
                <Fleche />
              </a>
            </li>
          </ul>
          <p className={styles.pays}>{COORDONNEES.pays}</p>
        </div>

        <nav aria-labelledby="pied-site" className={styles.site}>
          <h2 id="pied-site" className={styles.intitule}>
            Le site
          </h2>
          <ul className={styles.liens}>
            {SITE.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={styles.lien}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pied-expertises" className={styles.expertises}>
          <h2 id="pied-expertises" className={styles.intitule}>
            Nos expertises
          </h2>
          <ul className={`${styles.liens} ${styles.deux}`}>
            {EXPERTISES.map((e) => (
              <li key={e.slug}>
                <Link href={`/expertises/${e.slug}`} className={styles.lien}>
                  {e.court}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={styles.bas}>
        <p>© {await annee()} KAÏA</p>
        <ul className={styles.legal}>
          <li>
            <Link href="/mentions-legales" className={styles.lien}>
              Mentions légales
            </Link>
          </li>
          <li>
            <Link href="/confidentialite" className={styles.lien}>
              Confidentialité
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
