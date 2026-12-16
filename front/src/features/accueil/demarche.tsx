"use client";

import { preparerToile, useSceneDisponible } from "./scene-disponible";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ETAPES } from "./demarche-data";
import type { Maquette } from "./maquette";
import styles from "./demarche.module.css";
import { useEtapes, usePage } from "@/features/contenus/contexte";

const hauteurSuffisante = () => matchMedia("(min-height: 44rem)");
function ecouterHauteur(changement: () => void) {
  const media = hauteurSuffisante();
  media.addEventListener("change", changement);
  return () => media.removeEventListener("change", changement);
}
const N = ETAPES.length;
const deux = (n: number) => String(n).padStart(2, "0");

function avancement(el: HTMLElement) {
  const course = el.offsetHeight - innerHeight;
  return course > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / course)) : 0;
}

/** Aller à une étape : on défile jusqu'au moment où la maquette la montre. */
function allerA(el: HTMLElement, i: number) {
  const course = el.offsetHeight - innerHeight;
  const haut = el.getBoundingClientRect().top + scrollY;
  const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({ top: haut + (Math.min(N - 1, Math.max(0, i)) / (N - 1)) * course, behavior: doux ? "auto" : "smooth" });
}

const TITRE = "Notre démarche";

/**
 * « Notre démarche » : du plan au bâtiment. Sur le bleu nuit d'un tirage de plan, une maquette
 * blanche se construit au fil du défilement, une étape de la démarche par chapitre : le terrain vu
 * du dessus, le tracé, la construction, le suivi, puis le bâtiment habité. La règle graduée en bas
 * dit où l'on en est et mène à chaque étape. Sans WebGL, les cinq étapes en liste.
 */
export function Demarche() {
  const textes = usePage("page-accueil");
  const liste = useEtapes();
  const peut3d = useSceneDisponible();
  const [perdu, setPerdu] = useState(false);
  const [active, setActive] = useState(0);
  const [pret, setPret] = useState(false);
  const section = useRef<HTMLElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const texte = useRef<HTMLDivElement>(null);
  const regle = useRef<HTMLOListElement>(null);
  const maquette = useRef<Maquette | null>(null);

  const assezHaut = useSyncExternalStore(
    ecouterHauteur,
    () => hauteurSuffisante().matches,
    () => false,
  );
  const en3d = peut3d && assezHaut && !perdu;

  useEffect(() => {
    const el = section.current;
    const canvas = toile.current;
    if (!en3d || !el || !canvas) return;
    let annule = false;
    const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const proche = new IntersectionObserver(
      ([x]) => {
        if (!x.isIntersecting || maquette.current) return;
        proche.disconnect();
        if (!preparerToile(canvas)) {
          setPerdu(true);
          return;
        }
        import("./maquette")
          .then(({ creerMaquette }) => {
            if (annule) return;
            maquette.current = creerMaquette(canvas, {
              doux,
              onEtape: setActive,
              onPerte: () => setPerdu(true),
              gauche: () => {
                const t = texte.current;
                if (!t || innerWidth < 1024) return 0;
                return t.getBoundingClientRect().right - canvas.getBoundingClientRect().left + 32;
              },
            });
            maquette.current.suivre(avancement(el));
            return maquette.current.prete.then(() => {
              if (!annule) setPret(true);
            });
          })
          .catch(() => {
            if (!annule) setPerdu(true);
          });
      },
      { rootMargin: "800px 0px" },
    );
    proche.observe(el);

    let image = 0;
    const lire = () => {
      image = 0;
      const p = avancement(el);
      regle.current?.style.setProperty("--p", String(p));
      maquette.current?.suivre(p);
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(lire);
    };
    const taille = new ResizeObserver(demander);
    taille.observe(el);
    lire();
    addEventListener("scroll", demander, { passive: true });
    addEventListener("resize", demander);

    return () => {
      annule = true;
      taille.disconnect();
      proche.disconnect();
      cancelAnimationFrame(image);
      removeEventListener("scroll", demander);
      removeEventListener("resize", demander);
      maquette.current?.detruire();
      maquette.current = null;
    };
  }, [en3d]);

  const entete = (
    <div className={styles.entete}>
      <h2 id="demarche-titre" className={styles.titre}>
        {TITRE}
      </h2>
      <p className={styles.chapeau}>{textes.demarcheChapeau}</p>
    </div>
  );

  if (!en3d) {
    return (
      <section aria-labelledby="demarche-titre" className={`${styles.section} ${styles.repli}`} data-feuille>
        {entete}
        <ol className={styles.liste}>
          {liste.map((e, i) => (
            <li key={e.titre} className={styles.item}>
              <span className={styles.itemNumero}>{deux(i + 1)}</span>
              <h3 className={styles.itemTitre}>{e.titre}</h3>
              <p className={styles.itemTexte}>{e.texte}</p>
              <p className={styles.metiers}>{e.metiers}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const e = liste[active];

  return (
    <section ref={section} aria-labelledby="demarche-titre" className={styles.section} data-pret={pret || undefined} data-feuille>
      <div className={styles.scene}>
        <span className={styles.synthese}>Image de synthèse</span>
        {entete}
        <canvas ref={toile} className={styles.toile} aria-hidden="true" />

        <div ref={texte} className={styles.etape} aria-live="polite">
          <p className={styles.compteur} aria-hidden="true">
            <span className={styles.masque}>
              {liste.map((x, i) => (
                <span key={x.titre} className={styles.defile} data-pos={i < active ? "avant" : i > active ? "apres" : "ici"}>
                  {deux(i + 1)}
                </span>
              ))}
            </span>
            <span className={styles.total}>/ {deux(N)}</span>
          </p>
          <div key={active} className={styles.detail}>
            <h3 className={styles.etapeTitre}>{e.titre}</h3>
            <p className={styles.etapeTexte}>{e.texte}</p>
            <p className={styles.metiers}>{e.metiers}</p>
          </div>
        </div>

        <ol ref={regle} className={styles.regle} aria-label="Étapes de la démarche">
          {liste.map((x, i) => (
            <li key={x.titre}>
              <button
                type="button"
                className={styles.graduation}
                onKeyDown={(event) => {
                  const touche = event.key;
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(touche)) return;
                  event.preventDefault();
                  const cible = touche === "Home" ? 0 : touche === "End" ? N - 1 : i + (touche === "ArrowRight" ? 1 : -1);
                  const bouton = regle.current?.querySelectorAll("button")[cible];
                  bouton?.focus({ preventScroll: true });
                  bouton?.click();
                }}
                aria-current={i === active ? "step" : undefined}
                onClick={() => section.current && allerA(section.current, i)}
              >
                <span className={styles.graduationNumero}>{deux(i + 1)}</span>
                <span className={styles.graduationNom}>{x.titre}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
