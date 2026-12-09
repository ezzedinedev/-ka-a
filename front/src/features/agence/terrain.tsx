"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./terrain.module.css";

type ProjetTerrain = { slug: string; titre: string; lieu: string; etat: string; image: StaticImageData; alt: string; synthese: boolean };

/**
 * « Sur le terrain » : quelques projets réels, à l'horizontale.
 * Grand écran, mouvement permis : la section prend la hauteur du chemin à parcourir, son contenu
 * reste à l'écran (sticky) et la bande glisse vers la gauche au rythme du défilement ; chaque
 * image glisse un peu dans son cadre. Pas d'épinglage GSAP : la hauteur est posée en CSS par le
 * script, puis ScrollTrigger recalcule, ce qui garde justes les déclencheurs des sections suivantes.
 * Ailleurs (téléphone, mode doux, sans script) : une rangée qu'on fait défiler au doigt, aimantée.
 */
export function Terrain({ projets, tete }: { projets: readonly ProjetTerrain[]; tete: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const bande = useRef<HTMLDivElement>(null);
  const barre = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = section.current;
    const piste = bande.current;
    if (!el || !piste) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      el.dataset.piste = "";
      const distance = () => Math.max(0, piste.scrollWidth - innerWidth);
      const hauteur = () => {
        el.style.height = `${innerHeight + distance()}px`;
      };
      hauteur();
      ScrollTrigger.addEventListener("refreshInit", hauteur);

      const glisse = gsap.to(piste, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
      });
      if (barre.current) {
        gsap.fromTo(
          barre.current,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } },
        );
      }
      gsap.utils.toArray<HTMLElement>("[data-glisse-image]", piste).forEach((image) => {
        gsap.fromTo(
          image,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: image.parentElement, containerAnimation: glisse, start: "left right", end: "right left", scrub: true },
          },
        );
      });
      ScrollTrigger.refresh();

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", hauteur);
        delete el.dataset.piste;
        el.style.height = "";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={section} aria-labelledby="terrain-titre" className={styles.terrain}>
      <div className={styles.collant}>
        <div ref={bande} className={styles.bande}>
          <div className={styles.tete}>{tete}</div>
          <ul className={styles.cartes}>
            {projets.map((p, i) => (
              <li key={p.slug} className={styles.carte}>
                <Link href={`/projets/${p.slug}`} className={styles.lien} data-curseur="Voir le projet">
                  <span className={styles.image}>
                    <span className={styles.imageGlisse} data-glisse-image="">
                      <Image src={p.image} alt={p.alt} fill sizes="(min-width: 1024px) 36vw, 84vw" className={styles.photo} />
                    </span>
                    <span className={styles.voile} aria-hidden="true" />
                    <span className={styles.haut}>
                      <span className={styles.numero}>{String(i + 1).padStart(2, "0")}</span>
                      {p.etat && <span className={styles.etat}>{p.etat}</span>}
                    </span>
                    <span className={styles.legende}>
                      <span className={styles.titre}>{p.titre}</span>
                      <span className={styles.lieu}>{p.lieu}</span>
                      {p.synthese && <span className={styles.synthese}>Image de synthèse</span>}
                    </span>
                    <span className={styles.fleche} aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                        <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <span className={styles.progression} aria-hidden="true">
          <span ref={barre} className={styles.barre} />
        </span>
      </div>
    </section>
  );
}
