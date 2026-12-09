import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Cadre } from "@/components/cadre/cadre";
import { Revelation } from "@/components/revelation/revelation";
import { FormulaireAcces } from "./formulaire-acces";
import styles from "@/app/espace-client/page.module.css";

const etapes = {
  connexion: { titre: "Espace client", description: "Connectez-vous avec le compte que l’agence vous a attribué." },
  oubli: { titre: "Mot de passe oublié", description: "Indiquez l’adresse e-mail de votre compte pour recevoir un lien de réinitialisation." },
  reinitialisation: { titre: "Nouveau mot de passe", description: "Choisissez le mot de passe que vous utiliserez désormais pour accéder à votre espace." },
};

export type EtapeAcces = keyof typeof etapes;

export function metadonneesAcces(etape: EtapeAcces): Metadata {
  const { titre, description } = etapes[etape];
  return { title: titre + " · KAÏA", description, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export function EcranAcces({ etape }: { etape: EtapeAcces }) {
  const { titre, description } = etapes[etape];
  const schema = { "@context": "https://schema.org", "@type": "WebPage", name: titre, description, inLanguage: "fr" };
  return (
    <>
      <main id="contenu" tabIndex={-1} className={styles.page}>
        <Link href="/" className={styles.retour} aria-label="KAÏA, retour à l’accueil">
          <Image src="/marque/kaia-logo.svg" alt="" width={61} height={52} unoptimized />
          <span>Retour à l’accueil</span>
        </Link>
        <FormulaireAcces etape={etape} titre={titre} description={description} />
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
      <Revelation key={etape} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}
