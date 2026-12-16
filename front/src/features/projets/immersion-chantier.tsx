"use client";

import { motion, useReducedMotion } from "motion/react";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Cadre } from "@/components/cadre/cadre";
import styles from "./immersion-chantier.module.css";

const EASE = [0.16, 1, 0.3, 1] as const;

// Le cadre se découvre de bas en haut (même geste que la galerie). k < 0 : mode doux, sans durée.
const DECOUVRE = {
  cache: { clipPath: "inset(100% -12px -12px -12px round 2.75rem)" },
  vu: (k: number) => ({
    clipPath: "inset(-12px -12px -12px -12px round 2.75rem)",
    transition: k < 0 ? { duration: 0 } : { duration: 1.3, ease: EASE },
  }),
};
const PLAN = {
  cache: { scale: 1.18 },
  vu: (k: number) => ({ scale: 1, transition: k < 0 ? { duration: 0 } : { duration: 1.8, ease: EASE } }),
};
const BOUTON = {
  cache: { opacity: 0, scale: 0.6 },
  vu: (k: number) => ({ opacity: 1, scale: 1, transition: k < 0 ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: 0.7 } }),
};

/**
 * « Immersion avec nous dans le chantier » : le film d'un chantier dans un grand cadre à encoches.
 * Dans le cadre, une boucle muette (l'extrait) tourne tant que le cadre est à l'écran ; sans extrait,
 * ou en mode doux, l'affiche reste fixe. Le bouton ouvre le film entier, avec le son, dans une
 * visionneuse plein écran (<dialog> natif : Échap ferme, le focus revient au bouton).
 */
export function ImmersionChantier({
  film,
  extrait,
  affiche,
  duree,
  legende,
}: {
  film: string;
  extrait?: string;
  affiche: StaticImageData;
  /** La durée lisible, « 4 min 29 s ». */
  duree: string;
  legende: string;
}) {
  const reduit = useReducedMotion();
  const zone = useRef<HTMLDivElement>(null);
  const boucle = useRef<HTMLVideoElement>(null);
  const visionneuse = useRef<HTMLDialogElement>(null);
  const lecteur = useRef<HTMLVideoElement>(null);
  const [ouvert, setOuvert] = useState(false);
  const [enLecture, setEnLecture] = useState(false);
  // Rendue au serveur comme au client (pas de dépendance au mode doux) : seule la lecture en dépend.
  const avecBoucle = Boolean(extrait) && !reduit;

  // La boucle ne tourne que visible à l'écran, et jamais derrière la visionneuse.
  useEffect(() => {
    const el = zone.current;
    const video = boucle.current;
    if (!el || !video || !avecBoucle) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !ouvert) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [avecBoucle, ouvert]);

  // Le défilement de la page est bloqué tant que la visionneuse est ouverte.
  useEffect(() => {
    if (!ouvert) return;
    const html = document.documentElement;
    const avant = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = avant;
    };
  }, [ouvert]);

  function ouvrir() {
    visionneuse.current?.showModal();
    setOuvert(true);
    lecteur.current?.play().catch(() => {});
  }

  function fermer() {
    visionneuse.current?.close();
  }

  return (
    <>
      <motion.div
        ref={zone}
        className={styles.scene}
        data-pose=""
        custom={reduit ? -1 : 0}
        initial="cache"
        whileInView="vu"
        viewport={{ once: true, amount: 0.25 }}
      >
        <motion.div className={styles.decouvre} data-entree="" variants={DECOUVRE} custom={reduit ? -1 : 0}>
          <Cadre
            className={styles.cadre}
            fond="var(--color-marine)"
            rayon="2.25rem"
            bas={
              <span className={styles.duree}>
                <span className={styles.point} aria-hidden="true" />
                Film · {duree}
              </span>
            }
          >
            <motion.span className={styles.plan} variants={PLAN} custom={reduit ? -1 : 0}>
              {/* L'affiche, toujours là ; la boucle se pose dessus en fondu dès qu'elle tourne. */}
              <Image src={affiche} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 86vw, 100vw" className={styles.media} />
              {extrait && (
                <video
                  ref={boucle}
                  className={`${styles.media} ${styles.boucle}`}
                  data-lecture={enLecture ? "" : undefined}
                  src={extrait}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-hidden="true"
                  tabIndex={-1}
                  onPlaying={() => setEnLecture(true)}
                />
              )}
            </motion.span>
            <span className={styles.voile} aria-hidden="true" />
            <span className={styles.legende}>{legende}</span>
          </Cadre>
          <motion.button
            type="button"
            className={styles.lire}
            onClick={ouvrir}
            aria-haspopup="dialog"
            variants={BOUTON}
            custom={reduit ? -1 : 0}
            whileHover={{ scale: reduit ? 1 : 1.06 }}
            whileTap={{ scale: reduit ? 1 : 0.95 }}
          >
            <span className={styles.lireRond} aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor">
                <path d="M8 4.8v16.4a1 1 0 0 0 1.5.86l13.2-8.2a1 1 0 0 0 0-1.72L9.5 3.94A1 1 0 0 0 8 4.8Z" />
              </svg>
            </span>
            <span className={styles.lireTexte}>
              Regarder le film
              <span className={styles.lireDuree}>{duree}, avec le son</span>
            </span>
          </motion.button>
        </motion.div>
      </motion.div>

      <dialog
        ref={visionneuse}
        className={styles.visionneuse}
        aria-label={`Le film du chantier, ${duree}`}
        onClose={() => {
          lecteur.current?.pause();
          setOuvert(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) fermer();
        }}
      >
        <div className={styles.ecran}>
          <video ref={lecteur} className={styles.film} src={film} poster={ouvert ? affiche.src : undefined} controls playsInline preload="none">
            Votre navigateur ne lit pas cette vidéo.{" "}
            <a href={film} download>
              Télécharger le film
            </a>
            .
          </video>
        </div>
        <button type="button" className={styles.fermer} onClick={fermer} autoFocus>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Fermer
        </button>
      </dialog>
    </>
  );
}
