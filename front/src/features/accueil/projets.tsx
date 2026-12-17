"use client";

import { preparerToile, useSceneDisponible } from "./scene-disponible";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FADA, VUES } from "./projets-data";
import type { Rotonde } from "./rotonde";
import styles from "./projets.module.css";

const N = VUES.length;
const deux = (n: number) => String(n).padStart(2, "0");

/** Avancement de la visite : 0 quand la section touche le haut de l'écran, 1 quand elle le quitte. */
function avancement(el: HTMLElement) {
  const course = el.offsetHeight - innerHeight;
  return course > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / course)) : 0;
}

/** Aller à une vue : on défile jusqu'au moment où la scène la montre de face. */
function allerA(el: HTMLElement, i: number) {
  const course = el.offsetHeight - innerHeight;
  const haut = el.getBoundingClientRect().top + scrollY;
  const j = Math.min(N - 1, Math.max(0, i));
  const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({ top: haut + (j / (N - 1)) * course, behavior: doux ? "auto" : "smooth" });
}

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
 * hémicycle, dans l'ordre d'une visite. La scène reste à l'écran pendant que la section défile, et
 * le défilement fait avancer la visite ; les flèches et l'appui sur un tirage font défiler la page
 * jusqu'à la vue voulue. La fiche du projet reste lisible en HTML à côté de la scène.
 * Sans WebGL (ou si le contexte est perdu), les mêmes vues en bande de cartes.
 *
 * Sur la fiche du projet (`surFiche`), la même salle sert de visite : titre et chapeau propres, la
 * carte ne dit plus que la vue regardée (la fiche est déjà sur la page), et le repli sans WebGL
 * est celui que fournit la page.
 */
export function Projets({
  fiche = FADA,
  id,
  titre: texteTitre = "Nos projets",
  chapeau = "En études au Burkina Faso : l’aérogare de Fada N’Gourma, en huit vues.",
  surFiche = false,
  repli,
}: {
  fiche?: { titre: string; description: string };
  id?: string;
  titre?: string;
  chapeau?: string;
  surFiche?: boolean;
  repli?: ReactNode;
} = {}) {
  const idTitre = id ? `${id}-titre` : "projets-titre";
  const peut3d = useSceneDisponible();
  const [perdu, setPerdu] = useState(false);
  const [active, setActive] = useState(0);
  const [pret, setPret] = useState(false);
  const [parti, setParti] = useState(false);
  const section = useRef<HTMLElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const rotonde = useRef<Rotonde | null>(null);

  const en3d = peut3d && !perdu;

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
        if (!preparerToile(canvas)) {
          setPerdu(true);
          return;
        }
        import("./rotonde")
          .then(({ creerRotonde }) => {
            if (annule) return;
            rotonde.current = creerRotonde(canvas, {
              tirages: VUES.map((v) => ({
                url: (w) => `/_next/image?url=${encodeURIComponent(v.image.src)}&w=${w}&q=75`,
                largeur: v.image.width,
                hauteur: v.image.height,
                flou: v.image.blurDataURL,
              })),
              doux,
              onActive: setActive,
              onChoisir: (i) => allerA(el, i),
              onPret: () => setPret(true),
              onPerte: () => setPerdu(true),
              gauche: () => {
                const fiche = el.querySelector("article");
                if (!fiche || innerWidth < 1024) return 0;
                return fiche.getBoundingClientRect().right - canvas.getBoundingClientRect().left + 32;
              },
            });
            rotonde.current.suivre(avancement(el));
            entree.observe(el);
          })
          .catch(() => {
            if (!annule) setPerdu(true);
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
      { rootMargin: "0px 0px -45% 0px" },
    );
    proche.observe(el);

    // Le défilement fait avancer la visite.
    let image = 0;
    const lire = () => {
      image = 0;
      const p = avancement(el);
      rotonde.current?.suivre(p);
      if (p > 0.02) setParti(true);
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(lire);
    };
    addEventListener("scroll", demander, { passive: true });
    addEventListener("resize", demander);

    return () => {
      annule = true;
      cancelAnimationFrame(image);
      removeEventListener("scroll", demander);
      removeEventListener("resize", demander);
      proche.disconnect();
      entree.disconnect();
      rotonde.current?.detruire();
      rotonde.current = null;
    };
  }, [en3d]);

  const aller = (i: number) => section.current && allerA(section.current, i);

  const vue = VUES[active];

  /** La fiche de l'aérogare ; en 3D, elle dit aussi quelle vue on regarde. */
  const carte = (v: (typeof VUES)[number] | null) => (
    <article className={styles.carte}>
      <p className={styles.mention}>Image de synthèse</p>
      {!surFiche && (
        <>
          <h3 className={styles.carteTitre}>{fiche.titre}</h3>
          <p className={styles.carteTexte}>{fiche.description}</p>
        </>
      )}
      {!surFiche && (
        <dl className={styles.fiche2}>
          {FADA.fiche.map((f) => (
            <div key={f.terme}>
              <dt>{f.terme}</dt>
              <dd>{f.valeur}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className={styles.carteBas}>
        {v ? (
          <p className={styles.vueNom} aria-live="polite">
            <span className="sr-only">
              Vue {active + 1} sur {N} :{" "}
            </span>
            <span key={v.nom} className={styles.vueTexte}>
              {v.nom}
            </span>
            <span className="sr-only">. {v.alt}</span>
          </p>
        ) : (
          <span />
        )}
        {!surFiche && (
          <Link href={`/projets/${FADA.slug}`} className={styles.action}>
            Voir le projet
            <span className={styles.pastille}>
              <Fleche sens="diagonale" />
            </span>
          </Link>
        )}
      </div>
    </article>
  );

  const titre = (
    <div className={styles.entete}>
      <h2 id={idTitre} className={styles.titre}>
        {texteTitre}
      </h2>
      <p className={styles.chapeau}>
        {chapeau}
        {!surFiche && (
          <>
            {" "}
            <Link href="/projets" className={styles.index}>
              Voir tous les projets
            </Link>
          </>
        )}
      </p>
    </div>
  );

  if (!en3d && repli) return repli;

  if (!en3d) {
    return (
      <section id={id} aria-labelledby={idTitre} className={`${styles.section} ${styles.repli}`}>
        {titre}
        <div className={styles.repliFiche}>{carte(null)}</div>
        <ul className={styles.bande}>
          {VUES.map((v, i) => (
            <li key={v.nom} className={styles.fiche}>
              <div className={styles.ficheImage}>
                <Image src={v.image} alt={v.alt} fill placeholder="blur" sizes="(min-width: 1024px) 40vw, 84vw" className="object-cover" />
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
    <section ref={section} id={id} aria-labelledby={idTitre} className={styles.section} data-pret={pret || undefined}>
      <div className={styles.scene}>
        {titre}

        <div className={styles.salle}>
          <canvas ref={toile} className={styles.toile} aria-hidden="true" />
        </div>

        <div className={styles.commandes}>
          <p className={styles.indice} data-cache={parti || undefined} aria-hidden="true">
            <span className={styles.indiceTrait} />
            Défilez pour parcourir la salle
          </p>
          <p className={styles.compteur} aria-hidden="true">
            <span className={styles.compteurActif}>{deux(active + 1)}</span> / {deux(N)}
          </p>
          <button type="button" className={styles.bouton} onClick={() => aller(active - 1)} disabled={active === 0} aria-label="Vue précédente">
            <Fleche sens="gauche" />
          </button>
          <button type="button" className={styles.bouton} onClick={() => aller(active + 1)} disabled={active === N - 1} aria-label="Vue suivante">
            <Fleche />
          </button>
        </div>

        {carte(vue)}
      </div>
    </section>
  );
}
