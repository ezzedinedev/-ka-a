"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cadre } from "@/components/cadre/cadre";
import styles from "./conviction.module.css";

type Vue = { slug: string; titre: string; etat?: string; lieu: string; fiche: boolean; image: StaticImageData; alt: string };

/** Le repère d'une encoche : l'état réel du projet et son lieu, ouvrant sa fiche quand elle existe. */
function Repere({ vue }: { vue: Vue }) {
  const contenu: ReactNode = (
    <>
      {vue.etat && <strong>{vue.etat}</strong>}
      <span className={styles.repereLieu}>{vue.lieu}</span>
    </>
  );
  return vue.fiche ? (
    <Link href={`/projets/${vue.slug}`} className={styles.repere}>
      {contenu}
      <span className="sr-only"> — Voir le projet {vue.titre}</span>
      <svg className={styles.repereFleche} width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  ) : (
    <span className={styles.repere}>{contenu}</span>
  );
}

/**
 * « Notre conviction » : « Les projets d'aujourd'hui façonnent l'avenir de demain. »
 * La phrase se lit sur un diptyque. À gauche, aujourd'hui : un chantier livré, en photo. À droite,
 * demain : un projet proposé, en image de synthèse. « Aujourd'hui » et « Demain » sont épinglés de
 * part et d'autre de la jointure. Pendant qu'on descend, la jointure glisse, demain gagne le cadre
 * (aujourd'hui recule un peu, demain arrive en glissant) et la seconde moitié de la phrase prend son
 * encre. Sur ordinateur, la scène reste à l'écran le temps du passage ; sur téléphone, elle joue
 * pendant que la section traverse l'écran. Sans JavaScript et en mode doux : la phrase entière, le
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
    // La même histoire, réglée sur un défilement : la jointure, la profondeur des images, l'encre des mots.
    const raconter = (tl: gsap.core.Timeline) => {
      tl.fromTo(el, { "--coupe": "88%" }, { "--coupe": "10%", duration: 1 }, 0);
      tl.fromTo(el.querySelector("[data-aujourdhui]"), { scale: 1 }, { scale: 1.08, duration: 1 }, 0);
      // La mention n'apparaît qu'une fois la vue proposée assez découverte pour la contenir : avant, elle était coupée au bord.
      tl.fromTo(el.querySelector("[data-synthese]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.3);
      tl.fromTo(el.querySelector("[data-demain-image]"), { xPercent: 8, scale: 1.08 }, { xPercent: 0, scale: 1, duration: 1 }, 0);
      tl.fromTo(
        el.querySelectorAll<HTMLElement>("[data-demain]"),
        { color: "var(--color-gris)" },
        { color: (_i: number, t: HTMLElement) => getComputedStyle(t).getPropertyValue("--encre"), stagger: 0.1, duration: 0.5 },
        0.15,
      );
    };
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      el.setAttribute("data-scene", "");
      raconter(gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } }));
      ScrollTrigger.refresh();
      return () => el.removeAttribute("data-scene");
    });
    mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
      const cadre = el.querySelector("[data-diptyque]") ?? el;
      raconter(gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: cadre, start: "top 85%", end: "bottom 35%", scrub: 0.5 } }));
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} aria-labelledby="conviction-titre" className={styles.conviction}>
      <div className={styles.collant}>
        <div className={styles.tete}>
          <h2 id="conviction-titre" className={styles.phrase}>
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
          </h2>
        </div>

        <div className={styles.bloc} data-diptyque="">
          <Cadre className={styles.diptyque} rayon="1.75rem" haut={<Repere vue={aujourdhui} />} bas={<Repere vue={demain} />}>
            <div className={styles.calque} data-aujourdhui="">
              <Image src={aujourdhui.image} alt={aujourdhui.alt} fill placeholder="blur" sizes="(min-width: 1440px) 1340px, 100vw" className={styles.photo} />
            </div>
            <div className={styles.demain}>
              <div className={styles.calque} data-demain-image="">
                <Image src={demain.image} alt={demain.alt} fill placeholder="blur" sizes="(min-width: 1440px) 1340px, 100vw" className={styles.photo} />
              </div>
              <span className={styles.synthese} data-synthese="">
                Image de synthèse
              </span>
            </div>
            <span className={styles.jointure} aria-hidden="true" />
            <span className={`${styles.temps} ${styles.tempsAujourdhui}`} aria-hidden="true">
              Aujourd’hui
            </span>
            <span className={`${styles.temps} ${styles.tempsDemain}`} aria-hidden="true">
              Demain
            </span>
          </Cadre>
        </div>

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
