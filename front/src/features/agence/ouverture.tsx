"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./ouverture.module.css";

/**
 * L'ouverture de « L'agence » : la photo de l'équipe, d'abord posée dans son cadre, en sort pour
 * remplir l'écran pendant qu'on défile ; elle s'assombrit en s'approchant de l'équipe, et la devise
 * de KAÏA s'allume mot à mot par-dessus. Le composant ne fait qu'écrire l'avancement (--p, de 0 à 1) ;
 * tout le reste est calculé par le CSS.
 *
 * Sans script, et en mode doux, la section a la hauteur d'un écran et montre l'état final, fixe.
 */
export function Ouverture({ image, alt, titre, devise, suite }: { image: StaticImageData; alt: string; titre: ReactNode; devise: string; suite: string }) {
  const section = useRef<HTMLElement>(null);
  const [pret, setPret] = useState(false);
  const mots = devise.split(" ");

  // D'abord la section prend sa hauteur de défilement (data-pret), ensuite on lit l'avancement.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- choix fait une fois, après l'hydratation
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPret(true);
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!pret || !el) return;
    let image = 0;
    const lire = () => {
      image = 0;
      const course = el.offsetHeight - innerHeight;
      const p = course > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / course)) : 1;
      el.style.setProperty("--p", p.toFixed(4));
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(lire);
    };
    lire();
    addEventListener("scroll", demander, { passive: true });
    addEventListener("resize", demander);
    return () => {
      cancelAnimationFrame(image);
      removeEventListener("scroll", demander);
      removeEventListener("resize", demander);
    };
  }, [pret]);

  return (
    <section ref={section} aria-labelledby="agence-titre" className={styles.ouverture} data-pret={pret || undefined}>
      <div className={styles.scene}>
        <div className={styles.cadre}>
          <Image src={image} alt={alt} fill priority placeholder="blur" sizes="100vw" className={styles.photo} />
          <span className={styles.voile} aria-hidden="true" />
        </div>

        <div className={styles.tete}>
          <h1 id="agence-titre" className={styles.titre}>
            {titre}
          </h1>
          <p className={styles.lieu}>Architecture et ingénierie, en Côte d’Ivoire et au Burkina Faso</p>
        </div>

        <div className={styles.message}>
          <p className={styles.devise} style={{ "--n": mots.length } as CSSProperties}>
            {mots.map((m, i) => (
              <span key={`${m}-${i}`} style={{ "--i": i } as CSSProperties}>
                {m}{" "}
              </span>
            ))}
          </p>
          <p className={styles.suite}>{suite}</p>
        </div>

        <p className={styles.indice} aria-hidden="true">
          <span className={styles.indiceTrait} />
          Défilez
        </p>
      </div>
    </section>
  );
}
