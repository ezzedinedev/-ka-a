"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Vue } from "./projets-data";
import styles from "./visionneuse.module.css";

const DUREE_VUE = 5200;

type Props = {
  vues: readonly Vue[];
  depart: number;
  fermer: () => void;
  indices?: number[];
  chapitre?: (indice: number) => string | undefined;
  credit?: string;
  projection?: boolean;
};

function Fleche({ gauche = false }: { gauche?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true" style={{ rotate: gauche ? "180deg" : undefined }}>
      <path d="M4 11h14M13 6l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** La liste conserve le filtre de la mosaïque. Le dialogue se monte uniquement à la demande. */
export function Visionneuse({ vues, depart, fermer, indices = vues.map((_, i) => i), chapitre, credit, projection = false }: Props) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const bande = useRef<HTMLOListElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const geste = useRef<{ x: number; y: number; id: number; gauche: number; haut: number } | null>(null);
  const doux = useReducedMotion();
  const [lecture, lire] = useState(projection);
  const [prete, memoriser] = useState<number | null>(null);
  const [zoom, agrandir] = useState(false);
  const [{ indice, sens }, choisir] = useState({ indice: depart, sens: 0 });
  const vue = vues[indice];
  const rang = indices.indexOf(indice);
  const nombre = indices.length;
  const photo = vue.alt.startsWith("Photo");
  const titre = chapitre?.(indice);
  const etiquette = (n: number) => String(n).padStart(2, "0");

  useEffect(() => {
    const el = dialogue.current;
    if (!el) return;
    const declencheur = document.activeElement;
    const racine = document.documentElement;
    const precedent = racine.style.overflow;
    racine.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      racine.style.overflow = precedent;
      if (declencheur instanceof HTMLElement) declencheur.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const liste = bande.current;
    const active = liste?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!active || !liste) return;
    if (liste.contains(document.activeElement)) active.focus({ preventScroll: true });
    liste.scrollTo({ left: active.offsetLeft + (active.offsetWidth - liste.clientWidth) / 2, behavior: doux || !sens ? "instant" : "smooth" });
  }, [indice, doux, sens]);

  // Le visiteur lance la projection. On attend le décodage de la prochaine vue.
  const suivante = indices[(rang + 1) % nombre];
  useEffect(() => {
    if (!lecture) return;
    const suspendre = () => {
      if (document.hidden) lire(false);
    };
    document.addEventListener("visibilitychange", suspendre);
    const minuterie =
      prete === suivante
        ? window.setTimeout(() => {
            choisir({ indice: suivante, sens: 1 });
            memoriser(null);
            if (rang + 2 === nombre) lire(false);
          }, DUREE_VUE)
        : undefined;
    return () => {
      clearTimeout(minuterie);
      document.removeEventListener("visibilitychange", suspendre);
    };
  }, [lecture, nombre, prete, rang, suivante]);

  function montrer(cible: number, direction: number) {
    lire(false);
    agrandir(false);
    choisir({ indice: indices[(cible + nombre) % nombre], sens: doux ? 0 : direction });
  }

  function basculerZoom() {
    const cadre = scene.current;
    if (!cadre) return;
    lire(false);
    agrandir(!zoom);
    if (!zoom) {
      cadre.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        cadre.scrollLeft = (cadre.scrollWidth - cadre.clientWidth) / 2;
        cadre.scrollTop = (cadre.scrollHeight - cadre.clientHeight) / 2;
      });
    }
  }

  function saisir(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    geste.current = { x: e.clientX, y: e.clientY, id: e.pointerId, gauche: e.currentTarget.scrollLeft, haut: e.currentTarget.scrollTop };
  }

  function deplacer(e: PointerEvent<HTMLDivElement>) {
    const p = geste.current;
    if (!zoom || !p || p.id !== e.pointerId || e.pointerType === "touch") return;
    e.currentTarget.scrollLeft = p.gauche + p.x - e.clientX;
    e.currentTarget.scrollTop = p.haut + p.y - e.clientY;
  }

  function relacher(e: PointerEvent<HTMLDivElement>) {
    const p = geste.current;
    geste.current = null;
    if (!p || p.id !== e.pointerId || zoom || nombre < 2) return;
    const dx = e.clientX - p.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - p.y)) {
      const pas = dx < 0 ? 1 : -1;
      montrer(rang + pas, pas);
    }
  }

  return (
    <dialog
      className={styles.dialogue}
      ref={dialogue}
      aria-label="Galerie du projet"
      onCancel={fermer}
      onKeyDown={(e) => {
        if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || (zoom && e.target === scene.current)) return;
        const destinations: Record<string, number> = { ArrowRight: rang + 1, ArrowLeft: rang - 1, Home: 0, End: nombre - 1 };
        if (Object.hasOwn(destinations, e.key)) {
          e.preventDefault();
          montrer(destinations[e.key], 0);
        }
      }}
    >
      <div className={styles.visite} data-lecture={lecture || undefined}>
        <div className={styles.entete}>
          <p className={styles.compte}>
            {etiquette(rang + 1)} / {etiquette(nombre)}
            {lecture && prete === suivante && !doux && (
              <motion.span
                key={indice}
                aria-hidden="true"
                className={styles.progression}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: DUREE_VUE / 1000, ease: "linear" }}
              />
            )}
          </p>
          {titre && <p className={styles.chapitre}>{titre}</p>}
          {nombre > 1 && (
            <button
              type="button"
              className={styles.projection}
              aria-label={lecture ? "Mettre le diaporama en pause" : "Lancer le diaporama"}
              title={lecture ? "Pause" : "Diaporama"}
              onClick={() => {
                agrandir(false);
                lire(!lecture);
              }}
            >
              <svg viewBox="0 0 22 22" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d={lecture ? "M5 4h4v14H5zM13 4h4v14h-4z" : "M6 3l13 8-13 8z"} />
              </svg>
              <span>{lecture ? "Pause" : "Diaporama"}</span>
            </button>
          )}
          <button
            type="button"
            className={styles.zoom}
            onClick={basculerZoom}
            aria-label={zoom ? "Revenir à la vue entière" : "Agrandir les détails"}
            title={zoom ? "Revenir à la vue entière" : "Agrandir les détails"}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6M7 10h6" />
              {!zoom && <path d="M10 7v6" />}
            </svg>
          </button>
          <button type="button" className={styles.fermer} onClick={fermer} aria-label="Fermer la visionneuse" autoFocus>
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div
          ref={scene}
          className={styles.scene}
          tabIndex={zoom ? 0 : -1}
          data-zoom={zoom || undefined}
          role="group"
          aria-label={zoom ? "Détail agrandi, déplacez la vue avec les flèches ou en faisant glisser l’image." : "Vue entière"}
          onPointerDown={saisir}
          onPointerMove={deplacer}
          onPointerUp={relacher}
          onPointerCancel={() => {
            geste.current = null;
          }}
        >
          {lecture && (
            <Image
              key={suivante}
              src={vues[suivante].image}
              alt=""
              aria-hidden="true"
              fill
              sizes="100vw"
              loading="eager"
              className={styles.tampon}
              onLoad={() => memoriser(suivante)}
              onError={() => lire(false)}
            />
          )}
          <AnimatePresence initial={false}>
            <motion.div
              key={indice}
              className={styles.image}
              initial={sens && !doux ? { opacity: 0, x: lecture ? 0 : sens * 22 } : false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: doux ? 0 : lecture ? 0.68 : 0.18 } }}
              transition={{ duration: doux ? 0 : lecture ? 0.72 : 0.38, ease: [0.16, 1, 0.3, 1] }}
            >
              <Image
                src={vue.image}
                alt={vue.alt}
                fill
                sizes={zoom ? "200vw" : "100vw"}
                placeholder="blur"
                draggable={false}
                loading="eager"
                className={styles.photo}
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className={styles.legende} aria-live={lecture ? "off" : "polite"} aria-atomic="true">
          <motion.h3
            key={indice}
            initial={sens && !doux ? { opacity: 0.6, y: 5 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: doux ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="sr-only">
              {rang + 1} sur {nombre}.{" "}
            </span>
            {vue.nom}
          </motion.h3>
          <p>{vue.alt.replace(/^[^:]+:\s*/, "").replace(/^./, (c) => c.toUpperCase())}</p>
          <small>
            {photo ? "Photo du chantier" : "Image de synthèse"}
            {credit && <> · {credit}</>}
          </small>
        </div>
        {nombre > 1 && (
          <div className={styles.navigation}>
            <button type="button" aria-label="Vue précédente" onClick={(e) => montrer(rang - 1, e.detail ? -1 : 0)}>
              <Fleche gauche />
            </button>
            <ol ref={bande} className={styles.bande} aria-label="Accès direct aux vues">
              {indices.map((i, j) => (
                <li key={i}>
                  <button
                    type="button"
                    className={styles.vignette}
                    aria-pressed={i === indice}
                    tabIndex={i === indice ? 0 : -1}
                    aria-label={`Vue ${j + 1} : ${vues[i].nom}`}
                    onClick={(e) => montrer(j, e.detail ? Math.sign(j - rang) : 0)}
                  >
                    <Image src={vues[i].image} alt="" fill sizes="80px" className={styles.miniature} />
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" aria-label="Vue suivante" onClick={(e) => montrer(rang + 1, e.detail ? 1 : 0)}>
              <Fleche />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
