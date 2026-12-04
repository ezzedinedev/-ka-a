"use client";

import Image, { type StaticImageData } from "next/image";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import esplanade from "../../../public/projets/aerogare-fada-ngourma/esplanade-zoom.jpg";
import perspective from "../../../public/projets/aerogare-fada-ngourma/perspective-crepuscule-entree.jpg";
import piste from "../../../public/projets/aerogare-fada-ngourma/arriere-zoom.jpg";
import aerienne from "../../../public/projets/aerogare-fada-ngourma/vue-oiseau-entree.jpg";
import styles from "./galerie.module.css";

type Vue = { label: string; src: StaticImageData; alt: string; position: string };

/** Quatre vues de l'aérogare (images de synthèse, planches APS). La première est celle du splash. */
export const VUES: readonly Vue[] = [
  {
    label: "Perspective d’entrée",
    src: perspective,
    alt: "",
    position: "",
  },
  {
    label: "Façade côté ville",
    src: esplanade,
    alt: "Façade principale de l’aérogare, image de synthèse : grande toiture et paroi ajourée ornée de motifs dorés, parvis et voie d’accès.",
    position: "object-[50%_55%]",
  },
  {
    label: "Vue aérienne",
    src: aerienne,
    alt: "Vue aérienne de l’aérogare, image de synthèse : toiture en coque, deux ailes, parvis et parkings côté ville.",
    position: "object-[50%_40%]",
  },
  {
    label: "Façade côté piste",
    src: piste,
    alt: "Façade côté piste de l’aérogare, image de synthèse : auvent ajouré, véhicules de piste devant le hall.",
    position: "object-[55%_50%]",
  },
];

/** Durée d'affichage d'une vue ; la barre de la vignette active se remplit pendant ce temps. */
const DUREE_MS = 6500;

type Etat = { index: number; choisir: (i: number) => void; pause: boolean; setPause: (p: boolean) => void; auto: boolean };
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
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAuto(!reduced.matches && !("splashCtrl" in html.dataset));
    update();
    const observer = new MutationObserver(update);
    observer.observe(html, { attributes: true, attributeFilter: ["data-splash-ctrl"] });
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, []);

  return (
    <GalerieContext.Provider value={{ index, choisir: setIndex, pause, setPause, auto }}>{children}</GalerieContext.Provider>
  );
}

/** Les vues, empilées dans le cadre. La première est rendue par le serveur (premier). */
export function GalerieVues({ premier }: { premier: ReactNode }) {
  const { index, setPause } = useGalerie();
  return (
    <div className={styles.vues} onPointerEnter={() => setPause(true)} onPointerLeave={() => setPause(false)}>
      {VUES.map((vue, i) => (
        <div key={vue.label} className={styles.vue} data-active={i === index ? "" : undefined} aria-hidden={i !== index}>
          {i === 0 ? (
            premier
          ) : (
            <Image src={vue.src} alt={vue.alt} fill sizes="(min-width: 1024px) 58vw, 100vw" className={`object-cover ${vue.position}`} />
          )}
        </div>
      ))}
    </div>
  );
}

/** Le nom de la vue affichée, dans la carte posée sur le cadre. */
export function GalerieLegende() {
  const { index } = useGalerie();
  return (
    <span key={index} className={styles.legende} aria-live="polite">
      {VUES[index].label}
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
            aria-label={`Afficher la vue : ${vue.label}`}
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
