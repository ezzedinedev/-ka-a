"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Cadre } from "@/components/cadre/cadre";
import styles from "./recit.module.css";

type Chapitre = { repere: string; titre: string; texte: string; image: StaticImageData; alt: string; synthese: boolean };

/**
 * L'histoire de KAÏA, chapitre par chapitre. Sur grand écran, l'image reste à l'écran pendant qu'on
 * lit : le chapitre au milieu de l'écran s'éclaire et son image monte par-dessus la précédente.
 * Sur téléphone, chaque chapitre porte sa propre image, dans le fil du texte.
 * Une seule des deux images d'un chapitre est affichée à une largeur donnée (l'autre est en
 * display: none, donc hors de l'arbre d'accessibilité) : chacune garde son texte de remplacement.
 * Mode doux : les images se remplacent sans glisser (recit.module.css).
 */
export function Recit({ chapitres }: { chapitres: readonly Chapitre[] }) {
  const [actif, setActif] = useState(0);
  const liste = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = liste.current;
    if (!el) return;
    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (entree.isIntersecting) setActif(Number((entree.target as HTMLElement).dataset.indice));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    el.querySelectorAll("[data-indice]").forEach((c) => observateur.observe(c));
    return () => observateur.disconnect();
  }, []);

  const courant = chapitres[actif];

  return (
    <div className={styles.recit}>
      <div className={styles.scene}>
        <Cadre
          className={styles.sceneCadre}
          fond="var(--color-papier)"
          rayon="2rem"
          haut={
            <span className={styles.compteur}>
              <span key={actif} className={styles.compteurChiffre}>
                {String(actif + 1).padStart(2, "0")}
              </span>
              <span className={styles.compteurTotal}>/ {String(chapitres.length).padStart(2, "0")}</span>
            </span>
          }
          bas={courant?.synthese ? <span className={styles.synthese}>Image de synthèse</span> : undefined}
        >
          {chapitres.map((c, i) => (
            <div key={c.titre} className={styles.vue} data-montre={i <= actif ? "" : undefined} style={{ zIndex: i }}>
              <Image src={c.image} alt={c.alt} fill placeholder="blur" sizes="(min-width: 1024px) 46vw, 1px" className={styles.photo} />
            </div>
          ))}
        </Cadre>
      </div>

      <ol ref={liste} className={styles.chapitres}>
        {chapitres.map((c, i) => (
          <li key={c.titre} className={styles.chapitre} data-indice={i} data-actif={i === actif ? "" : undefined}>
            <Cadre
              className={styles.vueMobile}
              fond="var(--color-papier)"
              rayon="1.5rem"
              revele
              bas={c.synthese ? <span className={styles.synthese}>Image de synthèse</span> : undefined}
            >
              <Image src={c.image} alt={c.alt} fill placeholder="blur" sizes="(max-width: 1023px) 92vw, 1px" className={styles.photoMobile} />
            </Cadre>
            <span className={styles.grandNumero} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className={styles.repere}>{c.repere}</p>
            <h3 className={styles.titre}>{c.titre}</h3>
            <p className={styles.texte}>{c.texte}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
