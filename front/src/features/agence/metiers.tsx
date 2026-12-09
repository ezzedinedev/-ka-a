"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import styles from "./metiers.module.css";

type Metier = { slug: string; court: string; titre: string; image: StaticImageData; alt: string; position: string };

const RESSORT = { stiffness: 260, damping: 30, mass: 0.7 };

/**
 * Les huit métiers en liste typographique, chacun vers sa page. À la souris, la photo du métier
 * survolé suit le pointeur sur un ressort et change d'une ligne à l'autre ; les autres lignes
 * s'effacent un peu. Au toucher et sur petit écran, chaque ligne montre sa vignette.
 * L'aperçu est décoratif (aria-hidden) : le lien dit déjà où il mène.
 */
export function Metiers({ metiers }: { metiers: readonly Metier[] }) {
  const zone = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, RESSORT);
  const sy = useSpring(y, RESSORT);

  const suivre = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !zone.current) return;
    const r = zone.current.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <div ref={zone} className={styles.zone} onPointerMove={suivre} onPointerLeave={() => setActif(null)}>
      <ul className={styles.liste} data-fiche="" data-survol={actif === null ? undefined : ""}>
        {metiers.map((m, i) => (
          <li key={m.slug} className={styles.ligne} data-fait="">
            <Link
              href={`/expertises/${m.slug}`}
              className={styles.lien}
              data-actif={actif === i ? "" : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActif(i);
              }}
              onFocus={() => setActif(null)}
            >
              <span className={styles.numero} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.vignette} aria-hidden="true">
                <Image src={m.image} alt="" fill sizes="4.5rem" className={styles.vignettePhoto} style={{ objectPosition: m.position || undefined }} />
              </span>
              <span className={styles.texte}>
                <span className={styles.nom}>{m.court}</span>
                {m.titre.toLowerCase() !== m.court.toLowerCase() && <span className={styles.titre}>{m.titre}</span>}
              </span>
              <span className={styles.fleche} aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                  <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
            <span className={styles.filet} data-filet="" aria-hidden="true" />
          </li>
        ))}
      </ul>

      <motion.div className={styles.apercu} style={{ x: sx, y: sy }} data-visible={actif === null ? undefined : ""} aria-hidden="true">
        <div className={styles.apercuCadre}>
          {metiers.map((m, i) => (
            <div key={m.slug} className={styles.apercuVue} data-montre={actif === i ? "" : undefined} style={{ "--rang": i } as CSSProperties}>
              <Image src={m.image} alt="" fill sizes="24rem" className={styles.apercuPhoto} style={{ objectPosition: m.position || undefined }} />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
