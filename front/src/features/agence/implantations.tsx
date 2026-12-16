"use client";
import Link from "next/link";
import { useAnimate } from "motion/react-mini";
import { useEffect, useRef, useState } from "react";
import { PRESENCE } from "./agence-data";
import { limites, voisins } from "./contours";
import styles from "./implantations.module.css";

type Projet = { titre: string; slug: string; pays?: string; lieu?: string };

export function Implantations({ projets }: { projets: Projet[] }) {
  const [actif, choisir] = useState<"ci" | "bf">("ci");
  const [ensemble, animer] = useAnimate<HTMLDivElement>();
  const precedent = useRef(actif);
  useEffect(() => {
    if (precedent.current === actif) return;
    precedent.current = actif;
    const doux = matchMedia("(prefers-reduced-motion: reduce)");
    if (doux.matches) return;
    const trace = animer("[data-contour]", { strokeDashoffset: [1, 0], opacity: [1, 1, 0] }, { duration: 0.58, ease: "easeOut" });
    const lignes = animer(
      '[data-actif="true"] :is(h3, li)',
      { transform: ["translateY(8px)", "translateY(0px)"], opacity: [0.62, 1] },
      { duration: 0.32, ease: [0.16, 1, 0.3, 1], delay: (i) => Math.min(i, 5) * 0.035 },
    );
    const terminer = () => {
      trace.cancel();
      lignes.cancel();
    };
    doux.addEventListener("change", terminer);
    return () => {
      doux.removeEventListener("change", terminer);
      terminer();
    };
  }, [actif, animer]);
  const pays = PRESENCE.map((p) => ({ ...p, id: p.indicatif === "+225" ? ("ci" as const) : ("bf" as const) }));
  return (
    <div ref={ensemble} className={styles.ensemble}>
      <div className={styles.tete}>
        <h2 id="presence-titre">Nos projets, pays par pays</h2>
        <p>
          KAÏA intervient partout. Ses projets publiés se trouvent aujourd’hui en Côte d’Ivoire et au Burkina Faso.{" "}
          <Link href="/parlons-de-votre-projet?pays=autre">Présenter un projet dans un autre pays</Link>
        </p>
      </div>
      <div className={styles.carte}>
        <svg viewBox="0 0 630 540" aria-hidden="true" focusable="false">
          <path d={voisins} fill="white" stroke="var(--color-filet)" strokeWidth="1.5" />
          {pays.map(({ id, pays: nom }) => {
            const x = id === "ci" ? 228 : 395,
              y = id === "ci" ? 373 : 158;
            return (
              <g key={id} data-actif={id === actif} onClick={() => choisir(id)}>
                <path d={limites[id]} stroke="white" strokeWidth="3" strokeLinejoin="round" />
                <text x={x} y={y} textAnchor="middle">
                  {nom}
                </text>
              </g>
            );
          })}
          <path
            data-contour=""
            d={limites[actif]}
            pathLength="1"
            strokeDasharray="1"
            fill="none"
            stroke="var(--color-kaia-vert)"
            strokeWidth="3"
            strokeLinejoin="round"
            pointerEvents="none"
            opacity="0"
          />
        </svg>
      </div>
      <div className={styles.contenu}>
        <div className={styles.choix} role="group" aria-label="Projets par pays">
          {pays.map(({ id, pays }) => (
            <button key={id} type="button" aria-pressed={id === actif} onClick={() => choisir(id)}>
              {pays}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {pays.map(({ id, pays, indicatif }) => (
            <div key={id} className={styles.liste} data-actif={actif === id}>
              <h3>
                {pays} <small>{indicatif}</small>
              </h3>
              <ul>
                {projets
                  .filter((p) => p.pays === pays)
                  .map((p) => (
                    <li key={p.slug}>
                      <Link href={`/projets/${p.slug}`}>
                        <span>
                          {p.titre}
                          {p.lieu && <small>{p.lieu}</small>}
                        </span>
                        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                          <path d="M3 17 17 3M4 3h13v13" />
                        </svg>
                      </Link>
                    </li>
                  ))}
              </ul>
              <Link className={styles.demande} href={`/parlons-de-votre-projet?pays=${id}`}>
                Présenter un projet {id === "ci" ? "en Côte d’Ivoire" : "au Burkina Faso"}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
