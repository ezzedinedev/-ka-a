"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ETAPES } from "./demarche-data";
import { EXPERTISES } from "./expertises-data";
import styles from "./manifeste.module.css";

/* Phrase de KAÏA (premier écran de « L'agence ») ; les mots marqués * passent en bleu. */
const PHRASE = "Construire son patrimoine, c’est d’abord avoir *une *vision, faire *un *choix et agir *avec *confiance.";

const CHIFFRES: { valeur: number; nom: string; detail: string; href: string }[] = [
  { valeur: EXPERTISES.length, nom: "Expertises", detail: "De l’architecture à la formation, sous un même toit.", href: "/expertises" },
  { valeur: ETAPES.length, nom: "Étapes", detail: "De la première étude à la vie du bâtiment.", href: "#demarche-titre" },
  { valeur: 2, nom: "Pays", detail: "Côte d’Ivoire et Burkina Faso.", href: "/agence" },
];

const deux = (n: number) => String(n).padStart(2, "0");

function Fleche() {
  return (
    <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Manifeste, entre le premier écran et les expertises. La phrase s'allume mot à mot au rythme du
 * défilement (GSAP, scrub) ; les trois chiffres, tirés des données du site, se comptent en entrant
 * à l'écran et leurs filets se tirent. Sans JavaScript ou en mode doux : la phrase est lisible en
 * entier et les chiffres sont posés.
 */
export function Manifeste() {
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = racine.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-mot]",
        { opacity: 0.12 },
        { opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: "[data-phrase]", start: "top 82%", end: "bottom 42%", scrub: 0.4 } },
      );
      gsap.utils.toArray<HTMLElement>("[data-chiffre]").forEach((bloc, i) => {
        const nombre = bloc.querySelector<HTMLElement>("[data-compte]");
        const filet = bloc.querySelector<HTMLElement>("[data-filet]");
        if (!nombre || !filet) return;
        const cible = Number(nombre.dataset.compte);
        const compte = { n: 0 };
        const tl = gsap.timeline({ scrollTrigger: { trigger: bloc, start: "top 88%", once: true }, delay: i * 0.12 });
        tl.fromTo(filet, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.out" }, 0)
          .fromTo(bloc.querySelectorAll("[data-monte]"), { yPercent: 105 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06 }, 0.1)
          .to(compte, { n: cible, duration: 1.3, ease: "expo.out", onUpdate: () => (nombre.textContent = deux(Math.round(compte.n))) }, 0.1);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const mots: ReactNode[] = PHRASE.split(" ").map((brut, i, tous) => {
    const fort = brut.startsWith("*");
    const mot = fort ? brut.slice(1) : brut;
    return (
      <span key={i}>
        <span data-mot className={fort ? styles.fort : undefined}>
          {mot}
        </span>
        {i < tous.length - 1 && " "}
      </span>
    );
  });

  return (
    <section ref={racine} aria-labelledby="manifeste-titre" className={styles.section}>
      <span className={styles.grille} aria-hidden="true" />
      <p className={styles.repere}>
        <span className={styles.point} aria-hidden="true" />
        L’agence en une phrase
      </p>
      <h2 id="manifeste-titre" className={styles.phrase} data-phrase>
        {mots}
      </h2>

      <ul className={styles.chiffres}>
        {CHIFFRES.map((c) => (
          <li key={c.nom} data-chiffre className={styles.chiffre}>
            <span className={styles.filet} data-filet aria-hidden="true" />
            <Link href={c.href} className={styles.lien}>
              <span className={styles.masque}>
                <span className={styles.nombre} data-monte data-compte={c.valeur}>
                  {deux(c.valeur)}
                </span>
              </span>
              <span className={styles.legende}>
                <span className={styles.masque}>
                  <span className={styles.nom} data-monte>
                    {c.nom}
                  </span>
                </span>
                <span className={styles.masque}>
                  <span className={styles.detail} data-monte>
                    {c.detail}
                  </span>
                </span>
              </span>
              <span className={styles.rond} aria-hidden="true">
                <Fleche />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
