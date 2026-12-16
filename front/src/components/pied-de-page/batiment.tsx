import type { CSSProperties, ReactNode } from "react";
import styles from "./pied-de-page.module.css";

/*
 * Élévation d'un bâtiment générique (le même que la maquette de « Notre démarche » : trois niveaux
 * et un attique), tracée au trait comme un plan. Ce n'est pas un projet de KAÏA.
 * Chaque trait porte sa plage d'apparition (--a → --b, en %).
 * - Sans `avance` : les plages se lisent dans l'entrée du pied de page à l'écran (CSS, défilement).
 * - Avec `avance` (0 à 100) : un trait est posé dès que `avance` atteint son --a, avec une
 *   transition CSS. Le formulaire de demande s'en sert pour montrer où en sont les réponses.
 */

const SOL = 300;
const NIVEAU = 70;
const POTEAUX = [70, 170, 270, 370, 470, 570];
const ATTIQUE = 4; // l'attique couvre les trois premières travées, comme sur la maquette

type Plage = { a: number; b: number };

export function Batiment({ avance, className }: { avance?: number; className?: string }) {
  const pilote = avance !== undefined;
  const style = ({ a, b }: Plage) => ({ "--a": a, "--b": b }) as CSSProperties;
  const fait = (a: number) => (pilote && avance >= a ? "" : undefined);

  const traits: ReactNode[] = [];
  const fenetres: ReactNode[] = [];

  for (let k = 0; k < 4; k++) {
    const bas = SOL - k * NIVEAU;
    const haut = k === 3 ? bas - 50 : bas - NIVEAU;
    const poteaux = k === 3 ? POTEAUX.slice(0, ATTIQUE) : POTEAUX;
    const debut = 22 + k * 13;

    poteaux.forEach((x, j) => {
      const a = debut + j * 1.2;
      traits.push(<line key={`p${k}-${j}`} className={styles.poteau} x1={x} y1={bas} x2={x} y2={haut} style={style({ a, b: a + 9 })} data-fait={fait(a)} />);
    });
    const fin = poteaux[poteaux.length - 1] + 12;
    const a = debut + 7;
    traits.push(<line key={`d${k}`} className={styles.dalle} x1={58} y1={haut} x2={fin} y2={haut} style={style({ a, b: a + 9 })} data-fait={fait(a)} />);

    // Deux baies par travée. La plupart s'allument, dans un ordre qui ne suit pas la lecture ;
    // quelques-unes restent sombres, comme dans un vrai bâtiment le soir.
    for (let j = 0; j < poteaux.length - 1; j++) {
      const largeur = (poteaux[j + 1] - poteaux[j] - 30) / 2;
      for (let w = 0; w < 2; w++) {
        const graine = j * 7 + k * 5 + w * 3;
        const allumee = graine % 5 !== 2;
        const af = 80 + (graine % 9) * 1.5;
        fenetres.push(
          <rect
            key={`f${k}-${j}-${w}`}
            className={allumee ? styles.fenetre : styles.fenetreSombre}
            x={poteaux[j] + 11 + w * (largeur + 8)}
            y={haut + 12}
            width={largeur}
            height={bas - haut - 24}
            rx={1.5}
            style={{ ...style({ a: af, b: af + 5 }), transitionDelay: pilote ? `${(graine % 9) * 70}ms` : undefined }}
            data-fait={fait(af)}
          />,
        );
      }
    }
  }

  // Brise-soleil sur les deux dernières travées du deuxième niveau.
  for (let x = 380; x <= 562; x += 9) {
    const a = 70 + (x - 380) / 30;
    traits.push(
      <line
        key={`b${x}`}
        className={styles.lame}
        x1={x}
        y1={SOL - 2 * NIVEAU - 4}
        x2={x}
        y2={SOL - 3 * NIVEAU + 4}
        style={style({ a, b: a + 6 })}
        data-fait={fait(a)}
      />,
    );
  }

  const arbres = [
    { x: 24, r: 20 },
    { x: 616, r: 24 },
  ];

  return (
    <svg
      className={`${styles.batiment} ${className ?? ""}`}
      viewBox="0 0 640 300"
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-pilote={pilote ? "" : undefined}
    >
      <g>{fenetres}</g>
      <g stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round">
        {traits}
        {!pilote && (
          <>
            <g className={styles.poteau} style={style({ a: 62, b: 72 })}>
              <path d="M390 90V55H556V90M471 55v35M390 79h166" />
            </g>
            <g className={styles.dalle} style={style({ a: 69, b: 78 })}>
              <path d="M379 54h188v-4H379z" />
              {Array.from({ length: 14 }, (_, i) => (
                <path key={i} d={`M${395 + i * 12} 54v6`} />
              ))}
            </g>
            <g className={styles.dalle} style={style({ a: 55, b: 66 })}>
              <path d="M58 152h224v8H58zM70 139h200M120 139v13m100-13v13" />
            </g>
            <g className={styles.poteau} style={style({ a: 44, b: 54 })}>
              <path d="M181 300v-56h78v56M220 244v56M183 256h74M213 272v9m14-9v9" />
            </g>
            <path className={styles.dalle} style={style({ a: 51, b: 60 })} d="M156 244h128v-5H156z" />
          </>
        )}
      </g>
      {arbres.map(({ x, r }, i) => (
        <g key={x} className={styles.arbre} style={style({ a: 74 + i * 4, b: 86 + i * 4 })} data-fait={fait(74 + i * 4)}>
          <line x1={x} y1={SOL} x2={x} y2={SOL - 28} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          {!pilote && <path d={`M${x} ${SOL - 28}v-${r * 1.5}m0 ${r * 0.8}l-10 -10m10 15l10 -10`} stroke="currentColor" strokeWidth="1.25" />}
          <circle cx={x} cy={SOL - 28 - r} r={r} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </svg>
  );
}
