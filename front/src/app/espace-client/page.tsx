import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Cadre } from "@/components/cadre/cadre";
import { Revelation } from "@/components/revelation/revelation";
import styles from "./page.module.css";

const description = "L’espace client de KAÏA est en préparation. Pour le suivi de votre chantier, contactez l’agence.";

export const metadata: Metadata = {
  title: "Espace client · KAÏA",
  description,
  alternates: { canonical: "/espace-client" },
  robots: { index: false, follow: true },
};

const donneesPage = { "@context": "https://schema.org", "@type": "WebPage", name: "Espace client", description, inLanguage: "fr" };

function Cadenas() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="5" y="10" width="14" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" strokeLinecap="round" />
    </svg>
  );
}

export default function EspaceClient() {
  return (
    <>
      <main id="contenu" tabIndex={-1} className={styles.page}>
        <Link href="/" className={styles.retour} aria-label="KAÏA, retour à l’accueil">
          <Image src="/marque/kaia-logo.svg" alt="" width={61} height={52} unoptimized />
          <span>Retour à l’accueil</span>
        </Link>
        <header className={styles.entete}>
          <h1>Espace client</h1>
          <p id="etat-connexion">L’accès en ligne est en préparation. En attendant, l’agence vous renseigne sur votre chantier.</p>
          <Link href="/contact" className={styles.contact}>
            Contacter l’agence <span aria-hidden="true">↗</span>
          </Link>
        </header>

        <form method="post" aria-label="Connexion à l’espace client" aria-describedby="etat-connexion" className={styles.formulaire}>
          {/* La connexion sera assurée par Laravel à l’étape 2. Aucun identifiant ne peut être saisi ou envoyé ici. */}
          <fieldset disabled>
            <legend>Connexion</legend>
            <label htmlFor="courriel-client">Adresse e-mail</label>
            <input id="courriel-client" type="email" autoComplete="username" />
            <label htmlFor="mot-de-passe-client">Mot de passe</label>
            <input id="mot-de-passe-client" type="password" autoComplete="current-password" />
            <button type="button">
              <Cadenas /> Se connecter
            </button>
          </fieldset>
        </form>
        <Cadre className={styles.photo} rayon="clamp(1.25rem, 2vw, 1.75rem)" revele bas={<span className={styles.legende}>Suivi de chantier</span>}>
          <Image
            src="/images/accueil/suivi-releves.jpg"
            alt="Une main annote un plan d’architecture au crayon."
            fill
            preload
            sizes="(max-width: 719px) 100vw, (max-width: 1439px) 50vw, 720px"
          />
        </Cadre>
      </main>
      <Revelation key="espace-client" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesPage) }} />
    </>
  );
}
