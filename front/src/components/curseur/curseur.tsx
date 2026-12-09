"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import styles from "./curseur.module.css";

/*
 * Curseur contextuel : au-dessus d'un élément marqué data-curseur (une image cliquable), une
 * pastille bleue suit la souris sur un ressort et dit ce que fait le clic (« Voir le projet »…).
 * Le pointeur natif disparaît seulement sur ces éléments, et seulement quand la pastille est là.
 * Souris seulement, jamais en mode doux (sans écouteurs, aucun libellé ne s'affiche).
 * Monté une fois, dans le gabarit racine.
 */
export function Curseur() {
  const [libelle, setLibelle] = useState<string | null>(null);
  const courant = useRef<string | null>(null);
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.6 });

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const racine = document.documentElement;
    let px = -200;
    let py = -200;

    const choisir = (cible: Element | null) => {
      const valeur = cible?.closest<HTMLElement>("[data-curseur]")?.dataset.curseur || null;
      if (valeur === courant.current) return;
      courant.current = valeur;
      setLibelle(valeur);
    };
    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      x.set(px);
      y.set(py);
      choisir(e.target as Element);
    };
    // Au défilement, l'élément sous la souris change sans qu'elle bouge.
    const defiler = () => choisir(document.elementFromPoint(px, py));
    const sortir = () => choisir(null);

    addEventListener("pointermove", bouger, { passive: true });
    addEventListener("scroll", defiler, { passive: true });
    racine.addEventListener("pointerleave", sortir);
    racine.setAttribute("data-curseur-pret", "");
    return () => {
      removeEventListener("pointermove", bouger);
      removeEventListener("scroll", defiler);
      racine.removeEventListener("pointerleave", sortir);
      racine.removeAttribute("data-curseur-pret");
    };
  }, [x, y]);

  return (
    <motion.div className={styles.curseur} style={{ x: sx, y: sy }} aria-hidden="true">
      <AnimatePresence>
        {libelle && (
          <motion.span
            key={libelle}
            className={styles.pastille}
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.2, opacity: 0, transition: { duration: 0.18 } }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
          >
            <span className={styles.texte}>{libelle}</span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
