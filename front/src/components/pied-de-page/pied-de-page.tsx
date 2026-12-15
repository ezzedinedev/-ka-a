import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { coordonnees } from "@/features/contenus/fusion";
import { lirePublications } from "@/features/contenus/publications";
import { IconeCourriel, IconeTelephone, IconeWhatsApp } from "@/components/icones/icones";
import { Batiment } from "./batiment";
import styles from "./pied-de-page.module.css";

/* Mêmes pages que la navigation principale. Hors accueil, elles restent à construire. */
const SITE = [
  { href: "/agence", label: "L’agence" },
  { href: "/expertises", label: "Nos expertises" },
  { href: "/projets", label: "Nos projets" },
  { href: "/contact", label: "Contact" },
  { href: "/parlons-de-votre-projet", label: "Parlons de votre projet" },
  { href: "/espace-client", label: "Espace client" },
] as const;

/** L'année du copyright, calculée au prérendu et gardée en cache (Next.js refuse une date nue). */
async function annee() {
  "use cache";
  return new Date().getFullYear();
}

/**
 * Pied de page commun, sur le bleu de KAÏA, comme un plan. En arrivant au bas de la page, la phrase
 * de l'agence se pose mot par mot pendant qu'un bâtiment monte sur la même ligne de sol ; ses
 * fenêtres s'allument quand la phrase s'achève. Tout est piloté par le défilement natif (CSS).
 * Les réseaux sociaux n'y figurent pas encore : leurs adresses ne sont pas connues (coordonnees.ts).
 */
export async function PiedDePage() {
  const coord = coordonnees(await lirePublications());
  const MOTS = coord.slogan.split(" ");
  return (
    <footer className={styles.pied}>
      <div className={styles.tete}>
        <Link href="/" className={styles.marque} aria-label="KAÏA, retour à l’accueil">
          {/* Le logo est posé tel quel sur une plaque blanche : ses couleurs ne se lisent pas sur le bleu. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- logo vectoriel fourni par KAÏA */}
          <img src="/marque/kaia-logo.svg" alt="" width={1293} height={1102} className={styles.logo} />
        </Link>
        <a href="#contenu" className={styles.haut} aria-label="Haut de page">
          <span className={styles.hautTexte}>Haut de page</span>
          <span className={styles.rond}>
            <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 11.5v-9M3.5 6 7 2.5 10.5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </a>
      </div>

      <div className={styles.chantier}>
        <p className={styles.slogan}>
          <span className="sr-only">{coord.slogan}</span>
          {MOTS.map((m, i) => (
            <Fragment key={i}>
              <span aria-hidden="true" className={styles.mot} style={{ "--a": 8 + i * 8, "--b": 30 + i * 8 } as CSSProperties}>
                <span>{m}</span>
              </span>{" "}
            </Fragment>
          ))}
        </p>
        <Batiment />
      </div>
      <div className={styles.sol} aria-hidden="true" />

      <div className={styles.infos}>
        <ul className={styles.contacts} aria-label="Nous joindre">
          <li>
            <a href={coord.telephone.lien} className={styles.contact}>
              <span className={styles.icone}>
                <IconeTelephone />
              </span>
              <span className={styles.contactTexte}>{coord.telephone.affiche}</span>
            </a>
          </li>
          <li>
            <a href={`mailto:${coord.courriel}`} className={styles.contact}>
              <span className={styles.icone}>
                <IconeCourriel />
              </span>
              <span className={styles.contactTexte}>{coord.courriel}</span>
            </a>
          </li>
          <li>
            <a href={coord.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.contact}>
              <span className={`${styles.icone} ${styles.iconeMarque}`}>
                <IconeWhatsApp />
              </span>
              <span className={styles.contactTexte}>WhatsApp</span>
            </a>
          </li>
        </ul>
        <nav aria-label="Pages du site">
          <ul className={styles.site}>
            {SITE.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={styles.lien}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={styles.bas}>
        <p>
          © {await annee()} KAÏA, {coord.pays}
        </p>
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
