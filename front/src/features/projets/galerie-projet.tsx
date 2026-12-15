"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { type PointerEvent as EvenementPointeur, useCallback, useEffect, useRef, useState } from "react";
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
const legende = (v: Vue) => v.alt.replace(/^[^:]+:\s*/, "").replace(/^./, (c) => c.toUpperCase());

function Fleche({ sens }: { sens: "g" | "d" }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true" style={sens === "g" ? { rotate: "180deg" } : undefined}>
      <path d="M4 11h14M13 6l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Galerie d'un projet : filtres par chapitre (s'il y en a), mosaïque de toutes les vues (les
 * douze premières, puis « Afficher toutes »), et visionneuse plein écran (dialog natif) :
 * flèches, clavier, glisser au doigt, Échap pour fermer.
 */
/** Une vue est une photo (chantier) plutôt qu'une image de synthèse : son texte alternatif le dit. */
const estPhoto = (v: Vue) => v.alt.startsWith("Photo");

export function GalerieProjet({ vues, chapitres = [] }: { vues: readonly Vue[]; chapitres?: readonly Chapitre[] }) {
  const reduit = useReducedMotion();
  const [chapitre, setChapitre] = useState<number | null>(null);
  const [tout, setTout] = useState(false);
  const [ouverte, setOuverte] = useState<number | null>(null);
  const dialogue = useRef<HTMLDialogElement>(null);
  const premiereAjoutee = useRef<HTMLButtonElement>(null);
  const depart = useRef<number | null>(null);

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
  const Mot = { photos: "Photo", vues: "Vue", images: "Image" }[mot];

  const ouvrir = (i: number) => {
    setOuverte(i);
    dialogue.current?.showModal();
  };
  const fermer = () => dialogue.current?.close();
  const aller = useCallback(
    (pas: number) => setOuverte((o) => (o === null ? o : indices[(indices.indexOf(o) + pas + indices.length) % indices.length])),
    [indices],
  );

  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    const surFermeture = () => setOuverte(null);
    d.addEventListener("close", surFermeture);
    return () => d.removeEventListener("close", surFermeture);
  }, []);

  // Visionneuse ouverte : la page derrière ne défile plus.
  const estOuverte = ouverte !== null;
  useEffect(() => {
    if (!estOuverte) return;
    const racine = document.documentElement;
    const precedent = racine.style.overflow;
    racine.style.overflow = "hidden";
    return () => {
      racine.style.overflow = precedent;
    };
  }, [estOuverte]);

  useEffect(() => {
    if (ouverte === null) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") aller(1);
      if (e.key === "ArrowLeft") aller(-1);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouverte, aller]);

  const glisserDebut = (e: EvenementPointeur) => {
    depart.current = e.clientX;
  };
  const glisserFin = (e: EvenementPointeur) => {
    if (depart.current === null) return;
    const dx = e.clientX - depart.current;
    depart.current = null;
    if (Math.abs(dx) > 50) aller(dx < 0 ? 1 : -1);
  };

  const choix = chapitres.map((c, k) => ({ ...c, nombre: (chapitres[k + 1]?.debut ?? vues.length) - c.debut }));
  const vue = ouverte === null ? null : vues[ouverte];
  const rangDansListe = ouverte === null ? 0 : indices.indexOf(ouverte) + 1;

  return (
    <>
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
                onClick={() => ouvrir(i)}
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

      <dialog ref={dialogue} className={styles.visionneuse} aria-label={`Visionneuse des ${mot}`} onClick={(e) => e.target === e.currentTarget && fermer()}>
        {vue && ouverte !== null && (
          <div className={styles.vTout}>
            <div className={styles.vHaut}>
              <p className={styles.vCompte}>
                <span>
                  {String(rangDansListe).padStart(2, "0")} / {String(indices.length).padStart(2, "0")}
                </span>
                {chapitreDe(ouverte) && <span className={styles.vChapitre}>{chapitreDe(ouverte)?.titre}</span>}
              </p>
              <button type="button" className={styles.vFermer} onClick={fermer} aria-label="Fermer la visionneuse" autoFocus>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className={styles.vScene} onPointerDown={glisserDebut} onPointerUp={glisserFin}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={ouverte}
                  className={styles.vImage}
                  initial={reduit ? false : { opacity: 0, scale: 0.985, filter: "blur(10px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={reduit ? undefined : { opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: reduit ? 0 : 0.5, ease: EASE }}
                >
                  <Image src={vue.image} alt={vue.alt} fill sizes="100vw" className={styles.vPhoto} placeholder="blur" />
                </motion.div>
              </AnimatePresence>
              {indices.length > 1 && (
                <>
                  <button type="button" className={`${styles.vNav} ${styles.vPrec}`} onClick={() => aller(-1)} aria-label={`${Mot} précédente`}>
                    <Fleche sens="g" />
                  </button>
                  <button type="button" className={`${styles.vNav} ${styles.vSuiv}`} onClick={() => aller(1)} aria-label={`${Mot} suivante`}>
                    <Fleche sens="d" />
                  </button>
                </>
              )}
            </div>

            <div className={styles.vBas} aria-live="polite" aria-atomic="true">
              <p className={styles.vNom}>{vue.nom}</p>
              <p className={styles.vTexte}>{legende(vue)}</p>
              <p className={styles.vNature}>{estPhoto(vue) ? "Photo du chantier" : "Image de synthèse"}</p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
