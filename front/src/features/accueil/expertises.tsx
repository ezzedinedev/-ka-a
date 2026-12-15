"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { useExpertises, usePage } from "@/features/contenus/contexte";
import styles from "./expertises.module.css";

function Fleche() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Un seul cadrage pour les trois ouvertures, quelle que soit la taille du support. */
function Decoupe({ id }: { id: string }) {
  return (
    <svg width="0" height="0" className={styles.decoupe} aria-hidden="true">
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <rect x="0" y=".15" width=".21" height=".74" rx=".032" ry=".05" />
          <rect x=".224" y="0" width=".56" height="1" rx=".032" ry=".05" />
          <rect x=".798" y=".085" width=".202" height=".74" rx=".032" ry=".05" />
        </clipPath>
      </defs>
    </svg>
  );
}

export function Expertises() {
  const { expertisesChapeau } = usePage("page-accueil");
  const liste = useExpertises();
  const [{ indice, precedent }, afficher] = useState({ indice: 0, precedent: -1 });
  const choisir = (i: number) => afficher((etat) => (i === etat.indice ? etat : { indice: i, precedent: etat.indice }));
  const actif = liste[indice];
  const masque = useId();

  return (
    <section aria-labelledby="expertises-titre" className={styles.section}>
      <header className={styles.entete}>
        <h2 id="expertises-titre">Nos expertises</h2>
        <p>{expertisesChapeau}</p>
      </header>
      <div className={styles.composition}>
        <figure className={styles.apercu}>
          <Decoupe id={masque} />
          <div className={styles.triptyque} style={{ clipPath: `url(#${masque})` }}>
            {liste.map(
              (metier, i) =>
                (i === indice || i === precedent) && (
                  <div className={styles.vue} key={metier.slug} aria-hidden={i !== indice}>
                    <Image
                      src={metier.image}
                      alt={metier.alt}
                      fill
                      sizes="(max-width: 820px) 92vw, (min-width: 1696px) 844px, 50vw"
                      className={styles.photo}
                      style={{ objectPosition: metier.position }}
                      placeholder={metier.image.blurDataURL ? "blur" : "empty"}
                      fetchPriority={precedent === -1 ? "low" : "auto"}
                    />
                    {metier.synthese && <span className={styles.mention}>Image de synthèse</span>}
                  </div>
                ),
            )}
          </div>
          <figcaption className={styles.legende}>
            <p>{actif.description}</p>
          </figcaption>
        </figure>
        <nav aria-label="Fiches des expertises">
          <ul className={styles.liste}>
            {liste.map((metier, i) => (
              <li key={metier.slug}>
                <Link
                  className={styles.ligne}
                  href={`/expertises/${metier.slug}`}
                  data-apercu={i === indice || undefined}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") choisir(i);
                  }}
                  onFocus={() => choisir(i)}
                >
                  {metier.court}
                  <span className={styles.rond}>
                    <Fleche />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={styles.suite}>
        <Link className={styles.toutes} href="/expertises">
          Voir toutes les expertises
          <span className={styles.rond}>
            <Fleche />
          </span>
        </Link>
        <Link className={styles.guide} href="/expertises#orientation">
          Aidez-moi à choisir
        </Link>
      </div>
    </section>
  );
}
