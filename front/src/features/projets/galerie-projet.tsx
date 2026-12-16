"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Visionneuse } from "./visionneuse";
import styles from "./galerie-projet.module.css";
import type { Chapitre, Vue } from "./projets-data";

const LIMITE = 12;
const EASE = [0.16, 1, 0.3, 1] as const;

/*
 * Entrée d'une case : le cadre se découvre de bas en haut et l'image se resserre, avec un décalage
 * par colonne (custom = rang dans la mosaïque ; -1 en mode doux : tout se pose sans mouvement). La case observe l'écran, pas le cadre : Chrome tient
 * compte du rognage de l'élément observé, et un cadre rogné à 100 % ne serait jamais « visible ».
 */
const CADRE = {
  cache: { clipPath: "inset(100% -8px -8px -8px)" },
  vu: (k: number) => ({ clipPath: "inset(-8px -8px -8px -8px)", transition: k < 0 ? { duration: 0 } : { duration: 1.2, ease: EASE, delay: (k % 3) * 0.09 } }),
};
const PLAN = {
  cache: { scale: 1.22 },
  vu: (k: number) => ({ scale: 1, transition: k < 0 ? { duration: 0 } : { duration: 1.7, ease: EASE, delay: (k % 3) * 0.09 } }),
};

type Forme = "large" | "etroit" | "tiers" | "moitie" | "bandeau";

/*
 * La mosaïque, par groupes de six : une large et une étroite (même hauteur), trois tiers, puis
 * un bandeau. Un groupe incomplet se referme proprement : une vue seule prend tout le bandeau,
 * deux vues se partagent la rangée.
 */
function formes(n: number): Forme[] {
  const r: Forme[] = [];
  for (let i = 0; i < n;) {
    const reste = n - i;
    if (reste === 1) {
      r.push("bandeau");
      i += 1;
      continue;
    }
    r.push("large", "etroit");
    i += 2;
    const tiers = Math.min(3, n - i);
    if (tiers === 3) r.push("tiers", "tiers", "tiers");
    else if (tiers === 2) r.push("moitie", "moitie");
    else if (tiers === 1) r.push("bandeau");
    i += tiers;
    if (tiers === 3 && i < n) {
      r.push("bandeau");
      i += 1;
    }
  }
  return r;
}

const TAILLES: Record<Forme, string> = {
  large: "(min-width: 1024px) 64vw, 100vw",
  etroit: "(min-width: 1024px) 32vw, 50vw",
  tiers: "(min-width: 1024px) 32vw, 50vw",
  moitie: "(min-width: 1024px) 48vw, 50vw",
  bandeau: "100vw",
};

/** Le nom de la vue sans le préfixe « Image de synthèse : » ou « Photo : » de son texte alternatif. */
const estPhoto = (v: Vue) => v.alt.startsWith("Photo");

export function GalerieProjet({ vues, chapitres = [] }: { vues: readonly Vue[]; chapitres?: readonly Chapitre[] }) {
  const reduit = useReducedMotion();
  const [chapitre, setChapitre] = useState<number | null>(null);
  const [tout, setTout] = useState(false);
  const [ouverte, setOuverte] = useState<{ indice: number; projection: boolean } | null>(null);
  const premiereAjoutee = useRef<HTMLButtonElement>(null);

  const chapitreDe = useCallback((i: number) => chapitres.findLast((c) => c.debut <= i), [chapitres]);
  const indices = vues.map((_, i) => i).filter((i) => chapitre === null || chapitreDe(i)?.debut === chapitre);
  const montres = tout ? indices : indices.slice(0, LIMITE);
  const disposition = formes(montres.length);
  useEffect(() => {
    if (tout) premiereAjoutee.current?.focus();
  }, [tout]);
  // Le mot qui compte les vues : photos, vues (images de synthèse), ou images quand les deux se mêlent.
  const nbPhotos = vues.filter(estPhoto).length;
  const mot = nbPhotos === vues.length ? "photos" : nbPhotos === 0 ? "vues" : "images";

  const choix = chapitres.map((c, k) => ({ ...c, nombre: (chapitres[k + 1]?.debut ?? vues.length) - c.debut }));

  return (
    <>
      <div className={styles.outils}>
        {choix.length > 1 && (
          <LayoutGroup id="galerie-chapitres">
            <div className={styles.filtres} role="group" aria-label="Afficher un chapitre">
              {[{ titre: "Tout", debut: null as number | null, nombre: vues.length }, ...choix].map((c) => (
                <button
                  key={c.titre}
                  type="button"
                  className={styles.filtre}
                  aria-pressed={chapitre === c.debut}
                  onClick={() => {
                    setChapitre(c.debut);
                    setTout(false);
                  }}
                >
                  {chapitre === c.debut && (
                    <motion.span
                      layoutId="chapitre-actif"
                      className={styles.filtreFond}
                      transition={reduit ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className={styles.filtreNom}>{c.titre}</span>
                  <span className={styles.filtreNombre}>{c.nombre}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        )}

        {indices.length > 1 && (
          <button type="button" className={styles.film} onClick={() => setOuverte({ indice: indices[0], projection: true })} aria-haspopup="dialog">
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 2l13 8-13 8z" />
            </svg>
            Lancer le diaporama
          </button>
        )}
      </div>
      <ul className={styles.mosaique}>
        <AnimatePresence mode="popLayout">
          {montres.map((i, k) => (
            <motion.li
              key={i}
              layout={!reduit}
              className={styles.case}
              data-forme={disposition[k]}
              exit={{ opacity: 0, transition: { duration: reduit ? 0 : 0.2 } }}
              transition={reduit ? { duration: 0 } : { duration: 0.6, ease: EASE }}
              custom={reduit ? -1 : k}
              initial="cache"
              whileInView="vu"
              viewport={{ once: true, amount: 0.15 }}
            >
              <button
                type="button"
                ref={k === LIMITE ? premiereAjoutee : undefined}
                className={styles.ouvrir}
                onClick={() => setOuverte({ indice: i, projection: false })}
                aria-label={`Agrandir : ${vues[i].nom}`}
                aria-haspopup="dialog"
              >
                <motion.span className={styles.cadre} data-parallaxe="" data-entree="" variants={CADRE} custom={reduit ? -1 : k}>
                  <motion.span className={styles.plan} variants={PLAN} custom={reduit ? -1 : k}>
                    <Image src={vues[i].image} alt={vues[i].alt} fill placeholder="blur" sizes={TAILLES[disposition[k]]} className={styles.photo} />
                  </motion.span>
                  <span className={styles.loupe} aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path
                        d="M10.5 3H15v4.5M7.5 15H3v-4.5M15 3l-5 5M3 15l5-5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </motion.span>
                <span className={styles.nom}>{vues[i].nom}</span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <noscript>
        <ul className={styles.mosaique}>
          {vues.map((v, i) => (
            <li key={i} className={styles.case} data-forme="moitie">
              <a className={styles.ouvrir} href={v.image.src}>
                <span className={styles.cadre}>
                  <Image src={v.image} alt={v.alt} fill sizes={TAILLES.moitie} className={styles.photo} />
                </span>
                <span className={styles.nom}>
                  {v.nom} · {estPhoto(v) ? "Photo du chantier" : "Image de synthèse"}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </noscript>

      {!tout && indices.length > LIMITE && (
        <div className={styles.suite}>
          <button type="button" className={styles.plus} onClick={() => setTout(true)}>
            Afficher les {indices.length - LIMITE} autres {mot}
            <span className={styles.plusPastille} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
          </button>
        </div>
      )}

      {ouverte !== null && (
        <Visionneuse
          vues={vues}
          indices={indices}
          depart={ouverte.indice}
          projection={ouverte.projection}
          chapitre={(i) => chapitreDe(i)?.titre}
          fermer={() => setOuverte(null)}
        />
      )}
    </>
  );
}
