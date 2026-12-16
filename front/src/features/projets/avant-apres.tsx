"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Visionneuse } from "./visionneuse";
import styles from "./avant-apres.module.css";
import type { Vue } from "./projets-data";

const EASE = [0.16, 1, 0.3, 1] as const;

/*
 * Entrée : le bloc observe l'écran et transmet à ses enfants (Chrome tient compte du rognage de
 * l'élément observé : un cadre rogné à 100 % ne serait jamais vu). Le cadre se découvre de bas en
 * haut ; le rognage déborde un peu pour garder l'anneau de focus. Les paires arrivent une à une.
 */
const CADRE = {
  cache: { clipPath: "inset(100% -12px -12px -12px round 2.75rem)" },
  // custom = -1 en mode doux : même état de départ qu'au rendu serveur, mais tout se pose sans mouvement.
  vu: (i: number) => ({ clipPath: "inset(-12px -12px -12px -12px round 2.75rem)", transition: i < 0 ? { duration: 0 } : { duration: 1.3, ease: EASE } }),
};
const PAIRE = {
  cache: { opacity: 0, x: 24 },
  vu: (i: number) => ({ opacity: 1, x: 0, transition: i < 0 ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: 0.3 + i * 0.07 } }),
};

export type Paire = { titre: string; avant: Vue; apres: Vue };

/**
 * Comparateur avant / après d'un chantier : la photo d'après en fond, celle d'avant par-dessus,
 * découpée à la position de la poignée. Un curseur natif (input range) couvre le cadre : glisser
 * à la souris ou au doigt, flèches au clavier. À la première apparition, la poignée balaie le
 * cadre une fois pour montrer le geste, après que le cadre s'est découvert de bas en haut et que
 * les paires sont arrivées une à une. En mode doux, rien ne bouge et la poignée reste au milieu.
 */
export function AvantApres({ paires }: { paires: readonly Paire[] }) {
  const [ouvert, ouvrir] = useState(false);
  const [rang, setRang] = useState(0);
  const [position, setPosition] = useState(50);
  const reduit = useReducedMotion();
  const cadre = useRef<HTMLDivElement>(null);
  const montre = useRef(false);
  const arreter = useRef<(() => void) | undefined>(undefined);
  function prendreLaMain() {
    montre.current = true;
    arreter.current?.();
    arreter.current = undefined;
  }
  const paire = paires[rang];

  useEffect(() => {
    const el = cadre.current;
    if (!el || reduit) return;
    const observateur = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || montre.current) return;
        montre.current = true;
        const a = animate(88, 50, { duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.9, onUpdate: (v) => setPosition(v) });
        arreter.current = () => a.stop();
        observateur.disconnect();
      },
      { threshold: 0.5 },
    );
    observateur.observe(el);
    return () => {
      observateur.disconnect();
      arreter.current?.();
    };
  }, [reduit]);

  return (
    <>
      <noscript>
        <ul className={styles.alternatives}>
          {paires.map(({ titre, avant, apres }) => (
            <li key={titre}>
              <h3>{titre}</h3>
              <a href={avant.image.src}>Avant les travaux</a>
              <a href={apres.image.src}>Après les travaux</a>
            </li>
          ))}
        </ul>
      </noscript>
      <motion.div ref={cadre} className={styles.comparateur} custom={reduit ? -1 : 0} initial="cache" whileInView="vu" viewport={{ once: true, amount: 0.3 }}>
        <div>
          <motion.div className={styles.cadre} data-entree="" style={{ "--pos": `${position}%` } as CSSProperties} variants={CADRE} custom={reduit ? -1 : 0}>
            <div key={`apres-${rang}`} className={styles.couche}>
              <Image src={paire.apres.image} alt={paire.apres.alt} fill placeholder="blur" sizes="(min-width: 1024px) 64vw, 100vw" className={styles.photo} />
            </div>
            <div key={`avant-${rang}`} className={`${styles.couche} ${styles.avant}`}>
              <Image src={paire.avant.image} alt={paire.avant.alt} fill placeholder="blur" sizes="(min-width: 1024px) 64vw, 100vw" className={styles.photo} />
            </div>
            <span hidden={position < 22} className={`${styles.etiquette} ${styles.etiquetteAvant}`} aria-hidden="true">
              Avant
            </span>
            <span hidden={position > 78} className={`${styles.etiquette} ${styles.etiquetteApres}`} aria-hidden="true">
              Après
            </span>
            <span className={styles.poignee} aria-hidden="true">
              <span className={styles.bouton}>
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path d="M8 6 3 11l5 5M14 6l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={position}
              onPointerDown={prendreLaMain}
              onChange={(e) => {
                prendreLaMain();
                setPosition(e.target.valueAsNumber);
              }}
              className={styles.curseur}
              aria-label={`${paire.titre} : glisser pour comparer avant et après les travaux`}
              aria-valuetext={`${Math.round(position)} % de la photo d’avant visible`}
            />
          </motion.div>

          <div className={styles.choix} role="group" aria-label="Affichage de la comparaison">
            {[100, 50, 0].map((valeur, i) => (
              <button
                key={valeur}
                type="button"
                aria-pressed={position === valeur}
                onClick={() => {
                  prendreLaMain();
                  setPosition(valeur);
                }}
              >
                {["Avant", "Comparer", "Après"][i]}
              </button>
            ))}
            <button
              type="button"
              aria-label="Agrandir les deux photos"
              aria-haspopup="dialog"
              onClick={() => {
                prendreLaMain();
                ouvrir(true);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M12 2h6v6M8 18H2v-6M18 2l-6 6M2 18l6-6" />
              </svg>
            </button>
          </div>
          {ouvert && (
            <Visionneuse
              vues={[paire.avant, paire.apres]}
              depart={position >= 50 ? 0 : 1}
              chapitre={(i) => (i === 0 ? "Avant les travaux" : "Après les travaux")}
              fermer={() => ouvrir(false)}
            />
          )}
        </div>
        {paires.length > 1 && (
          <ol className={styles.paires} aria-label="Choisir une comparaison" data-entree-liste="">
            {paires.map((p, i) => (
              <motion.li key={p.titre} variants={PAIRE} custom={reduit ? -1 : i}>
                <button
                  type="button"
                  className={styles.paire}
                  aria-pressed={i === rang}
                  onClick={() => {
                    prendreLaMain();
                    setRang(i);
                  }}
                >
                  <span className={styles.vignette}>
                    <Image src={p.apres.image} alt="" fill sizes="5rem" className={styles.photo} />
                  </span>
                  <span className={styles.paireTexte}>
                    <span className={styles.paireTitre}>{p.titre}</span>
                    <span className={styles.paireNombre}>
                      {i + 1} sur {paires.length}
                    </span>
                  </span>
                </button>
              </motion.li>
            ))}
          </ol>
        )}
      </motion.div>
    </>
  );
}
