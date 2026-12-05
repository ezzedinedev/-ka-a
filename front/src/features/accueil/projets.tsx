"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FADA, VUES } from "./projets-data";
import type { Rotonde } from "./rotonde";
import styles from "./projets.module.css";

const N = VUES.length;
const deux = (n: number) => String(n).padStart(2, "0");

/* WebGL disponible ? Mesuré une fois côté navigateur ; côté serveur on rend la liste. */
let webgl: boolean | null = null;
const lireWebgl = () => {
  if (webgl === null) {
    try {
      webgl = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webgl = false;
    }
  }
  return webgl;
};
const rien = () => () => {};

function Fleche({ sens = "droite" }: { sens?: "gauche" | "droite" | "diagonale" }) {
  const d = sens === "diagonale" ? "M3.5 10.5 10.5 3.5M5 3.5h5.5V9" : "M2.5 7h9M8 3.5 11.5 7 8 10.5";
  return (
    <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={sens === "gauche" ? { transform: "scaleX(-1)" } : undefined}>
      <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * « Nos projets » : l'aérogare de Fada N'Gourma en 3D. Ses huit rendus sont accrochés sur un
 * hémicycle, dans l'ordre d'une visite ; on parcourt la salle au doigt, à la souris, avec les
 * flèches ou en touchant un tirage. La fiche du projet reste lisible en HTML à côté de la scène.
 * Sans WebGL (ou si le contexte est perdu), les mêmes vues en bande de cartes.
 */
export function Projets() {
  const peut3d = useSyncExternalStore(rien, lireWebgl, () => null);
  const [perdu, setPerdu] = useState(false);
  const [active, setActive] = useState(0);
  const [pret, setPret] = useState(false);
  const [touche, setTouche] = useState(false);
  const section = useRef<HTMLElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const rotonde = useRef<Rotonde | null>(null);

  const en3d = peut3d === true && !perdu;

  useEffect(() => {
    const el = section.current;
    const canvas = toile.current;
    if (!en3d || !el || !canvas) return;
    let annule = false;
    const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // On charge three.js quand la section approche, on lance l'entrée quand elle est bien là.
    const proche = new IntersectionObserver(
      ([x]) => {
        if (!x.isIntersecting || rotonde.current) return;
        proche.disconnect();
        import("./rotonde").then(({ creerRotonde }) => {
          if (annule) return;
          rotonde.current = creerRotonde(canvas, {
            tirages: VUES.map((v) => ({
              url: (w) => `/_next/image?url=${encodeURIComponent(v.image.src)}&w=${w}&q=75`,
              largeur: v.image.width,
              hauteur: v.image.height,
            })),
            doux,
            onActive: setActive,
            onPret: () => setPret(true),
            onPerte: () => setPerdu(true),
            gauche: () => {
              const fiche = el.querySelector("article");
              if (!fiche || innerWidth < 1024) return 0;
              return fiche.getBoundingClientRect().right - canvas.getBoundingClientRect().left + 32;
            },
          });
          entree.observe(el);
        });
      },
      { rootMargin: "800px 0px" },
    );
    const entree = new IntersectionObserver(
      ([x]) => {
        if (x.isIntersecting && rotonde.current) {
          rotonde.current.entrer();
          entree.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    proche.observe(el);

    return () => {
      annule = true;
      proche.disconnect();
      entree.disconnect();
      rotonde.current?.detruire();
      rotonde.current = null;
    };
  }, [en3d]);

  const decaler = (d: number) => {
    setTouche(true);
    rotonde.current?.decaler(d);
  };

  const vue = VUES[active];

  /** La fiche de l'aérogare ; en 3D, elle dit aussi quelle vue on regarde. */
  const carte = (v: (typeof VUES)[number] | null) => (
    <article className={styles.carte}>
      <p className={styles.mention}>Image de synthèse</p>
      <h3 className={styles.carteTitre}>{FADA.titre}</h3>
      <p className={styles.carteTexte}>{FADA.description}</p>
      <dl className={styles.fiche2}>
        {FADA.fiche.map((f) => (
          <div key={f.terme}>
            <dt>{f.terme}</dt>
            <dd>{f.valeur}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.carteBas}>
        {v ? (
          <p className={styles.vueNom} aria-live="polite">
            <span className="sr-only">Vue {active + 1} sur {N} : </span>
            <span key={v.nom} className={styles.vueTexte}>
              {v.nom}
            </span>
            <span className="sr-only">. {v.alt}</span>
          </p>
        ) : (
          <span />
        )}
        <Link href={`/projets/${FADA.slug}`} className={styles.action}>
          Voir le projet
          <span className={styles.pastille}>
            <Fleche sens="diagonale" />
          </span>
        </Link>
      </div>
    </article>
  );

  const titre = (
    <div className={styles.entete}>
      <h2 id="projets-titre" className={styles.titre}>
        Nos projets
      </h2>
      <p className={styles.chapeau}>En études au Burkina Faso : l’aérogare de Fada N’Gourma, en huit vues.</p>
    </div>
  );

  if (!en3d) {
    return (
      <section aria-labelledby="projets-titre" className={`${styles.section} ${styles.repli}`}>
        {titre}
        <div className={styles.repliFiche}>{carte(null)}</div>
        <ul className={styles.bande}>
          {VUES.map((v, i) => (
            <li key={v.nom} className={styles.fiche}>
              <div className={styles.ficheImage}>
                <Image src={v.image} alt={v.alt} fill sizes="(min-width: 1024px) 40vw, 84vw" className="object-cover" />
                <span className={`verre ${styles.ficheMention}`}>Image de synthèse</span>
              </div>
              <p className={styles.ficheNumero}>
                {deux(i + 1)} / {deux(N)}
              </p>
              <h3 className={styles.ficheTitre}>{v.nom}</h3>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section ref={section} aria-labelledby="projets-titre" className={styles.section} data-pret={pret || undefined}>
      {titre}

      <div className={styles.salle}>
        <canvas ref={toile} className={styles.toile} aria-hidden="true" onPointerDown={() => setTouche(true)} />
      </div>

      <div className={styles.commandes}>
        <p className={styles.indice} data-cache={touche || undefined} aria-hidden="true">
          <span className={styles.indiceTrait} />
          Faites glisser pour parcourir la salle
        </p>
        <p className={styles.compteur} aria-hidden="true">
          <span className={styles.compteurActif}>{deux(active + 1)}</span> / {deux(N)}
        </p>
        <button type="button" className={styles.bouton} onClick={() => decaler(-1)} aria-label="Vue précédente">
          <Fleche sens="gauche" />
        </button>
        <button type="button" className={styles.bouton} onClick={() => decaler(1)} aria-label="Vue suivante">
          <Fleche />
        </button>
      </div>

      {carte(vue)}
    </section>
  );
}
