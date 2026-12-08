import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Revelation } from "@/components/revelation/revelation";
import styles from "./introuvable.module.css";

const titre = "Page introuvable";
const description = "Aucune page ne correspond à cette adresse. Retrouvez l’accueil ou les projets de KAÏA.";
export const metadata: Metadata = { title: titre + " · KAÏA", description, robots: { index: false } };

export default function PageIntrouvable() {
  return (
    <main id="contenu" className={styles.page}>
      <Link href="/" className={styles.marque} aria-label="KAÏA, accueil">
        <Image src="/marque/kaia-logo.svg" alt="" width={61} height={52} unoptimized />
      </Link>
      <div className={styles.message}>
        <div aria-hidden="true" className={styles.numero}>
          <span>4</span>
          <span className={styles.ouverture} data-revele="ouverture">
            <Image src="/images/accueil/villa-tropicale.jpg" alt="" fill sizes="(max-width: 640px) 20vw, 150px" />
          </span>
          <span>4</span>
        </div>
        <h1>
          <span className="sr-only">Erreur 404 : </span>
          {titre}
        </h1>
        <p>Aucune page ne correspond à cette adresse.</p>
        <nav aria-label="Poursuivre la visite" className={styles.issues}>
          <Link href="/" className={styles.accueil}>
            Revenir à l’accueil <span aria-hidden="true">↗</span>
          </Link>
          <Link href="/projets" className={styles.projets}>
            Voir les projets
          </Link>
        </nav>
      </div>
      <Revelation key="page-introuvable" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: titre, description, inLanguage: "fr" }),
        }}
      />
    </main>
  );
}
