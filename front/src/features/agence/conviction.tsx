"use client";

import Image, { type StaticImageData } from "next/image";
import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cadre } from "@/components/cadre/cadre";
import styles from "./conviction.module.css";

type Vue = { titre: string; lieu: string; image: StaticImageData; alt: string };

/**
 * « Notre conviction » : « Les projets d'aujourd'hui façonnent l'avenir de demain. »
 * La phrase se lit sur un diptyque. À gauche, aujourd'hui : un chantier livré, en photo. À droite,
 * demain : un projet à l'étude, en image de synthèse. Pendant qu'on descend, la scène reste à
 * l'écran, la jointure glisse et demain gagne le cadre, pendant que la seconde moitié de la phrase
 * prend son encre. Sans JavaScript, sur téléphone et en mode doux : la phrase entière, le
 * diptyque coupé au milieu, rien ne bouge.
 */
export function Conviction({
  phrase,
  suite,
  pays,
  aujourdhui,
  demain,
}: {
  phrase: string;
  suite: string;
  pays: readonly string[];
  aujourdhui: Vue;
  demain: Vue;
}) {
  const section = useRef<HTMLElement>(null);
  const mots = phrase.split(" ");
  const coupure = 3; // « Les projets d'aujourd'hui » | « façonnent l'avenir de demain. »

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      el.setAttribute("data-scene", "");
      const demainMots = el.querySelectorAll<HTMLElement>("[data-demain]");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      tl.fromTo(el, { "--coupe": "88%" }, { "--coupe": "10%", duration: 1 }, 0);
      tl.fromTo(
        demainMots,
        { color: "#b4bccb" },
        { color: (_i: number, t: HTMLElement) => getComputedStyle(t).getPropertyValue("--encre"), stagger: 0.1, duration: 0.5 },
        0.15,
      );
      ScrollTrigger.refresh();
      return () => el.removeAttribute("data-scene");
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} aria-labelledby="conviction-titre" className={styles.conviction}>
      <div className={styles.collant}>
        <div className={styles.tete}>
          <h2 id="conviction-titre" className={styles.etiquette}>
            Notre conviction
          </h2>
          <p className={styles.phrase}>
            <span className={styles.moitie}>
              {mots.slice(0, coupure).map((m, i) => (
                <Fragment key={i}>
                  {m}
                  {i < coupure - 1 && " "}
                </Fragment>
              ))}
            </span>{" "}
            <span className={styles.moitie}>
              {mots.slice(coupure).map((m, i, reste) => (
                <Fragment key={i}>
                  <span data-demain="" className={i >= reste.length - 2 ? styles.accent : styles.mot}>
                    {m}
                  </span>
                  {i < reste.length - 1 && " "}
                </Fragment>
              ))}
            </span>
          </p>
        </div>

        <Cadre
          className={styles.diptyque}
          rayon="1.75rem"
          haut={
            <span className={styles.repere}>
              <strong>Aujourd’hui</strong>
              <span className={styles.repereLieu}>{aujourdhui.titre}</span>
            </span>
          }
          bas={
            <span className={styles.repere}>
              <strong>Demain</strong>
              <span className={styles.repereLieu}>{demain.titre}, image de synthèse</span>
            </span>
          }
        >
          <Image src={aujourdhui.image} alt={aujourdhui.alt} fill placeholder="blur" sizes="(min-width: 1440px) 1340px, 100vw" className={styles.photo} />
          <div className={styles.demain}>
            <Image src={demain.image} alt={demain.alt} fill placeholder="blur" sizes="(min-width: 1440px) 1340px, 100vw" className={styles.photo} />
          </div>
          <span className={styles.jointure} aria-hidden="true" />
        </Cadre>

        <div className={styles.pied}>
          <p className={styles.suite}>{suite}</p>
          <ul className={styles.pays} aria-label="Nos deux pays">
            {pays.map((p) => (
              <li key={p}>
                <span className={styles.point} aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
