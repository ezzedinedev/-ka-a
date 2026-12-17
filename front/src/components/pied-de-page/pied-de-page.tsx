import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { coordonnees, expertises } from "@/features/contenus/fusion";
import { lirePublications } from "@/features/contenus/publications";
import { IconeCourriel, IconeTelephone, IconeWhatsApp } from "@/components/icones/icones";
import { Batiment } from "./batiment";
import styles from "./pied-de-page.module.css";

/* Les pages du site, dans l'ordre de la barre de navigation. */
const SITE = [
  { href: "/", label: "Accueil" },
  { href: "/agence", label: "L’agence" },
  { href: "/expertises", label: "Nos expertises" },
  { href: "/projets", label: "Nos projets" },
  { href: "/contact", label: "Contact" },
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
  const publications = await lirePublications();
  const coord = coordonnees(publications);
  const metiers = expertises(publications);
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

      {/* Quatre colonnes : nous joindre, le site, les huit métiers, votre projet. */}
      <div className={styles.infos}>
        <section aria-labelledby="pied-joindre" className={styles.colonne}>
          <h2 id="pied-joindre" className={styles.colonneTitre}>
            Nous joindre
          </h2>
          <ul className={styles.contacts}>
            <li>
              <a href={coord.telephone.lien} className={styles.contact}>
                <span className={styles.icone}>
                  <IconeTelephone />
                </span>
                <span className={styles.contactTexte}>{coord.telephone.affiche}</span>
              </a>
            </li>
            <li>
              <a href={coord.autre.lien} className={styles.contact}>
                <span className={styles.icone}>
                  <IconeTelephone />
                </span>
                <span className={styles.contactTexte}>{coord.autre.affiche}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${coord.courriel}`} className={styles.contact}>
                <span className={styles.icone}>
                  <IconeCourriel />
                </span>
                <span className={styles.contactTexte}>
                  {coord.courriel.split("@")[0]}@<wbr />
                  {coord.courriel.split("@")[1]}
                </span>
              </a>
            </li>
            <li>
              <a href={coord.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.contact}>
                <span className={`${styles.icone} ${styles.iconeMarque}`}>
                  <IconeWhatsApp />
                </span>
                <span className={styles.contactTexte}>WhatsApp</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </li>
          </ul>
          <p className={styles.pays}>
            <span className={styles.paysPoint} aria-hidden="true" />
            Côte d’Ivoire
            <span className={styles.paysPoint} aria-hidden="true" />
            Burkina Faso
          </p>
        </section>

        <nav aria-labelledby="pied-site" className={styles.colonne}>
          <h2 id="pied-site" className={styles.colonneTitre}>
            Le site
          </h2>
          <ul className={styles.liste}>
            {SITE.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={styles.lien}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pied-metiers" className={styles.colonne}>
          <h2 id="pied-metiers" className={styles.colonneTitre}>
            Nos huit métiers
          </h2>
          <ul className={styles.liste}>
            {metiers.map((m) => (
              <li key={m.slug}>
                <Link href={`/expertises/${m.slug}`} className={styles.lien}>
                  {m.court}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="pied-projet" className={styles.colonne}>
          <h2 id="pied-projet" className={styles.colonneTitre}>
            Votre projet
          </h2>
          <p className={styles.texte}>Décrivez-le en quelques étapes : l’équipe vous recontacte par le moyen que vous préférez.</p>
          <Link href="/parlons-de-votre-projet" className={styles.demande}>
            Décrire mon projet
            <span className={styles.demandeRond} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
          <Link href="/espace-client" className={styles.lien}>
            Espace client : suivre mon chantier
          </Link>
        </section>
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
