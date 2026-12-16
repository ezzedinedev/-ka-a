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
  const navigation = useRef<HTMLElement>(null);
  // Le même repère de lecture pilote la photographie, le numéro et la progression du chapitre.
  useEffect(() => {
    const racine = liste.current;
    const sommaire = navigation.current;
    if (!racine || !sommaire) return;
    const articles = Array.from(racine.querySelectorAll<HTMLElement>("[data-indice]"));
    const liens = sommaire.querySelectorAll("a");
    let image = 0;
    const lire = () => {
      image = 0;
      const milieu = innerHeight * 0.5;
      const cadres = articles.map((article) => article.getBoundingClientRect());
      let indice = 0;
      cadres.forEach(({ top }, i) => {
        if (top <= milieu) indice = i;
      });
      cadres.forEach(({ top, height }, i) => {
        const fin = cadres[i + 1]?.top ?? top + height;
        const part = Math.min(1, Math.max(0, (milieu - top) / Math.max(1, fin - top)));
        liens[i].style.setProperty("--progression", part.toFixed(3));
      });
      setActif(indice);
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(lire);
    };
    const taille = new ResizeObserver(demander);
    taille.observe(racine);
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    lire();
    return () => {
      taille.disconnect();
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
    };
  }, [chapitres]);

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
            <div key={c.titre} aria-hidden={i !== actif} className={styles.vue} data-montre={i <= actif ? "" : undefined} style={{ zIndex: i }}>
              <Image src={c.image} alt={c.alt} fill placeholder="blur" sizes="(min-width: 1600px) 60vw, 95vw" className={styles.photo} />
            </div>
          ))}
        </Cadre>
        <nav ref={navigation} aria-label="Chapitres de notre histoire" className={styles.sommaire}>
          {chapitres.map((c, i) => (
            <a
              key={i}
              href={`#histoire-${i + 1}`}
              aria-current={actif === i ? "location" : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                const chapitre = liste.current?.querySelector<HTMLElement>(`[data-indice="${i}"]`);
                if (!chapitre) return;
                e.preventDefault();
                chapitre.focus({ preventScroll: true });
                chapitre.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
              }}
            >
              <span className={styles.bande} aria-hidden="true" />
              {c.repere}
            </a>
          ))}
        </nav>
      </div>

      <ol ref={liste} className={styles.chapitres}>
        {chapitres.map((c, i) => (
          <li key={c.titre} id={`histoire-${i + 1}`} tabIndex={-1} className={styles.chapitre} data-indice={i} data-actif={i === actif ? "" : undefined}>
            <Cadre
              className={styles.vueMobile}
              fond="var(--color-papier)"
              rayon="1.5rem"
              revele
              bas={c.synthese ? <span className={styles.synthese}>Image de synthèse</span> : undefined}
            >
              <Image src={c.image} alt={c.alt} fill placeholder="blur" sizes="(max-width: 1023px) 92vw, 672px" className={styles.photoMobile} />
            </Cadre>
            <span className={styles.grandNumero} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className={styles.titre}>{c.titre}</h3>
            <p className={styles.texte}>{c.texte}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
