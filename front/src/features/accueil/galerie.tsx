"use client";

import Image, { type StaticImageData } from "next/image";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import villas from "../../../public/images/accueil/rendu-villas-jumelees.jpg";
import atrium from "../../../public/images/accueil/rendu-atrium.jpg";
import equipe from "../../../public/images/accueil/equipe-chantier.jpg";
import releves from "../../../public/images/accueil/suivi-releves.jpg";
import type { PlanVivant } from "./plan-vivant";
import styles from "./galerie.module.css";

/**
 * synthese : image de synthèse d'un projet, signalée comme telle dans la carte.
 * centre : le même cadrage que la classe object-position, pour le plan vivant (0..1).
 */
type Vue = { label: string; src: StaticImageData; alt: string; position: string; centre: [number, number]; synthese?: boolean };

/**
 * Les quatre métiers de KAÏA, un par vue (sources dans docs/sources-photos.md).
 * La première est celle du splash. Rendus et photo d'équipe : fournis par KAÏA.
 */
export const VUES: readonly Vue[] = [
  { label: "Développement immobilier", src: villas, alt: "", position: "", centre: [0.7, 0.55], synthese: true },
  {
    label: "Conception architecturale",
    src: atrium,
    alt: "Atrium circulaire sur plusieurs niveaux, coursives plantées et colonne d’eau sous une verrière.",
    position: "object-[62%_50%]",
    centre: [0.62, 0.5],
    synthese: true,
  },
  {
    label: "Réalisation",
    src: equipe,
    alt: "L’équipe KAÏA en casques et gilets sur un chantier en cours.",
    position: "object-[53%_30%]",
    centre: [0.53, 0.3],
  },
  {
    label: "Suivi de chantier",
    src: releves,
    alt: "Mains annotant un carnet au milieu de plans et de photos de chantier.",
    position: "object-[50%_50%]",
    centre: [0.5, 0.5],
  },
];

/** Durée d'affichage d'une vue ; la barre de la vignette active se remplit pendant ce temps. */
const DUREE_MS = 6500;

type Etat = {
  index: number;
  choisir: (i: number) => void;
  pause: boolean;
  setPause: (p: boolean) => void;
  auto: boolean;
  arret: boolean;
  permuter: () => void;
};
const GalerieContext = createContext<Etat | null>(null);

function useGalerie() {
  const etat = useContext(GalerieContext);
  if (!etat) throw new Error("Galerie : composant hors de <GalerieProvider>.");
  return etat;
}

/**
 * La galerie démarre quand le splash est fini, et ne défile pas seule si l'utilisateur
 * demande moins de mouvement : les vignettes restent alors de simples commandes.
 */
export function GalerieProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(false);
  const [arret, arreter] = useState(false);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAuto(!reduced.matches && html.dataset.splash !== "full" && html.dataset.splash !== "short");
    update();
    const observer = new MutationObserver(update);
    observer.observe(html, { attributes: true, attributeFilter: ["data-splash"] });
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, []);

  return (
    <GalerieContext.Provider value={{ index, choisir: setIndex, pause: pause || arret, setPause, auto, arret, permuter: () => arreter((v) => !v) }}>
      {children}
    </GalerieContext.Provider>
  );
}

/**
 * Les vues, empilées dans le cadre. La première est rendue par le serveur (premier).
 * Par-dessus, le plan vivant (plan-vivant.ts) : chargé après coup, seulement avec WebGL2 et sans mode
 * doux. Chaque changement de vue passe par le plan de la nouvelle image ; à la souris, une loupe
 * montre le plan sous le rendu. Les <img> restent le contenu : sans le canevas, rien ne manque.
 */
export function GalerieVues({ premier }: { premier: ReactNode }) {
  const { index, setPause } = useGalerie();
  const canevas = useRef<HTMLCanvasElement>(null);
  const moteur = useRef<PlanVivant | null>(null);
  const [complete, completer] = useState(false);
  useEffect(() => {
    // Laisser la priorité à la couverture, puis préparer les autres vues sur mobile.
    const media = matchMedia("(hover: none), (pointer: coarse)");
    const preparer = () => completer(true);
    const delai = setTimeout(preparer, media.matches ? 2800 : 0);
    return () => clearTimeout(delai);
  }, []);
  const affichee = useRef(index);

  useEffect(() => {
    // La loupe suit un pointeur précis. Sur écran tactile, la galerie utilise les images optimisées.
    if (!complete || matchMedia("(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)").matches) return;
    let vivant = true;
    void import("./plan-vivant").then(({ creerPlanVivant }) => {
      if (!vivant || !canevas.current) return;
      // Réutiliser les fichiers déjà choisis par le navigateur pour la galerie.
      const photos = canevas.current.parentElement?.querySelectorAll("img");
      if (!photos || photos.length !== VUES.length) return;
      const images = VUES.map((v, i) => ({ photo: photos[i], centre: v.centre }));
      moteur.current = creerPlanVivant(canevas.current, images, affichee.current, () => {});
    });
    return () => {
      vivant = false;
      moteur.current?.detruire();
      moteur.current = null;
    };
  }, [complete]);

  useEffect(() => {
    if (index === affichee.current) return;
    affichee.current = index;
    void moteur.current?.passer(index);
  }, [index]);

  return (
    <div
      className={styles.vues}
      onPointerEnter={() => setPause(true)}
      onPointerLeave={() => {
        setPause(false);
        moteur.current?.loupe(null);
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !moteur.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        moteur.current.loupe(e.clientX - r.left, e.clientY - r.top);
      }}
    >
      {VUES.map((vue, i) => (
        <div key={vue.label} className={styles.vue} data-active={i === index ? "" : undefined} aria-hidden={i !== index}>
          {i === 0 ? (
            premier
          ) : complete || i === index ? (
            <Image
              src={vue.src}
              alt={vue.alt}
              fill
              fetchPriority={i === index ? "auto" : "low"}
              sizes="(min-width: 1024px) 58vw, 100vw"
              placeholder="blur"
              className={`object-cover ${vue.position}`}
            />
          ) : (
            <noscript>
              <Image src={vue.src} alt={vue.alt} fill sizes="100vw" />
            </noscript>
          )}
        </div>
      ))}
      <canvas ref={canevas} className={styles.plan} aria-hidden="true" />
    </div>
  );
}

/** Le métier affiché, dans la carte posée sur le cadre. */
export function GalerieLegende() {
  const { index } = useGalerie();
  return (
    <span key={index} className={styles.legende} aria-live="polite">
      <span className={styles.metier}>{VUES[index].label}</span>
      {VUES[index].synthese && <span className={styles.mention}>Image de synthèse</span>}
    </span>
  );
}

/** Le repère de l'encoche : « Nos métiers », le numéro de la vue et un trait par vue, l'actif allongé. */
export function GalerieRepere() {
  const { index, auto, arret, permuter } = useGalerie();
  return (
    <span className={styles.repere}>
      <span>Nos métiers</span>
      <span className={styles.numero} aria-hidden="true">
        {String(index + 1).padStart(2, "0")}/{String(VUES.length).padStart(2, "0")}
      </span>
      {auto && (
        <button
          type="button"
          className={styles.lecture}
          onClick={permuter}
          aria-label={arret ? "Reprendre le défilement des vues" : "Suspendre le défilement des vues"}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={arret ? "M4 2 14 8 4 14Z" : "M4 2H7V14H4ZM10 2H13V14H10Z"} />
          </svg>
        </button>
      )}
    </span>
  );
}

/** Les vignettes : elles choisissent la vue ; celle qui est active se remplit d'une barre de progression. */
export function GalerieVignettes() {
  const { index, choisir, pause, setPause, auto } = useGalerie();
  return (
    <ul className={styles.vignettes} onPointerEnter={() => setPause(true)} onPointerLeave={() => setPause(false)}>
      {VUES.map((vue, i) => (
        <li key={vue.label}>
          <button
            type="button"
            className={styles.vignette}
            aria-pressed={i === index}
            aria-label={`Afficher la vue : ${vue.label}`}
            onClick={() => choisir(i)}
            onFocus={() => setPause(true)}
            onBlur={() => setPause(false)}
          >
            <Image src={vue.src} alt="" fill sizes="7rem" className="object-cover" />
            {i === index && (
              <span className={styles.progression} aria-hidden="true">
                <span
                  className={styles.remplissage}
                  style={
                    {
                      "--duree": `${DUREE_MS}ms`,
                      animationPlayState: pause || !auto ? "paused" : "running",
                    } as React.CSSProperties
                  }
                  onAnimationEnd={() => choisir((index + 1) % VUES.length)}
                />
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
