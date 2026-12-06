import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Revelation } from "@/components/revelation/revelation";
import styles from "./document.module.css";

export function DocumentPublic({
  titre,
  description,
  confidentialite = false,
  children,
}: {
  titre: string;
  description: string;
  confidentialite?: boolean;
  children: ReactNode;
}) {
  const autre = confidentialite ? { href: "/mentions-legales", titre: "Mentions légales" } : { href: "/confidentialite", titre: "Confidentialité" };
  return (
    <>
      <header className={styles.barre}>
        <Link href="/" className={styles.accueil} aria-label="KAÏA, retour à l’accueil">
          <Image src="/marque/kaia-logo.svg" alt="" width={58} height={49} unoptimized />
          <span>Accueil</span>
        </Link>
        <Link href={autre.href}>{autre.titre}</Link>
      </header>
      <main id="contenu" tabIndex={-1} className={styles.document}>
        <header className={styles.entete}>
          <h1>{titre}</h1>
          <p>{description}</p>
        </header>
        <div className={styles.filet} data-revele="trait" />
        {children}
      </main>
      <PiedDePage />
      <Revelation key={titre} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: titre, description, inLanguage: "fr" }),
        }}
      />
    </>
  );
}
