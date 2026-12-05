import type { CSSProperties } from "react";
import styles from "./pied-de-page.module.css";

/*
 * Élévation d'un bâtiment générique (le même que la maquette de « Notre démarche » : trois niveaux
 * et un attique), tracée au trait blanc comme un plan sur le bleu du pied de page. Ce n'est pas un
 * projet de KAÏA. Chaque trait reçoit sa plage dans l'entrée du pied de page (--a → --b, en %) :
 * le bâtiment monte niveau par niveau, puis ses fenêtres s'allument.
 */

const SOL = 300;
const NIVEAU = 70;
const POTEAUX = [70, 170, 270, 370, 470, 570];
const ATTIQUE = 4; // l'attique couvre les trois premières travées, comme sur la maquette

type Plage = { a: number; b: number };
const plage = ({ a, b }: Plage) => ({ "--a": a, "--b": b }) as CSSProperties;

export function Batiment() {
  const traits: React.ReactNode[] = [];
  const fenetres: React.ReactNode[] = [];

  for (let k = 0; k < 4; k++) {
    const bas = SOL - k * NIVEAU;
    const haut = k === 3 ? bas - 50 : bas - NIVEAU;
    const poteaux = k === 3 ? POTEAUX.slice(0, ATTIQUE) : POTEAUX;
    const debut = 22 + k * 13;

    poteaux.forEach((x, j) => {
      const a = debut + j * 1.2;
      traits.push(<line key={`p${k}-${j}`} className={styles.poteau} x1={x} y1={bas} x2={x} y2={haut} style={plage({ a, b: a + 9 })} />);
    });
    const fin = poteaux[poteaux.length - 1] + 12;
    traits.push(<line key={`d${k}`} className={styles.dalle} x1={58} y1={haut} x2={fin} y2={haut} style={plage({ a: debut + 7, b: debut + 16 })} />);

    // Deux baies par travée. La plupart s'allument, dans un ordre qui ne suit pas la lecture ;
    // quelques-unes restent sombres, comme dans un vrai bâtiment le soir.
    for (let j = 0; j < poteaux.length - 1; j++) {
      const largeur = (poteaux[j + 1] - poteaux[j] - 30) / 2;
      for (let w = 0; w < 2; w++) {
        const graine = j * 7 + k * 5 + w * 3;
        const allumee = graine % 5 !== 2;
        const a = 80 + (graine % 9) * 1.5;
        fenetres.push(
          <rect
            key={`f${k}-${j}-${w}`}
            className={allumee ? styles.fenetre : styles.fenetreSombre}
            x={poteaux[j] + 11 + w * (largeur + 8)}
            y={haut + 12}
            width={largeur}
            height={bas - haut - 24}
            rx={1.5}
            style={plage({ a, b: a + 5 })}
          />,
        );
      }
    }
  }

  // Brise-soleil sur les deux dernières travées du deuxième niveau.
  for (let x = 380; x <= 562; x += 9) {
    const a = 70 + (x - 380) / 30;
    traits.push(<line key={`b${x}`} className={styles.lame} x1={x} y1={SOL - 2 * NIVEAU - 4} x2={x} y2={SOL - 3 * NIVEAU + 4} style={plage({ a, b: a + 6 })} />);
  }

  const arbres = [
    { x: 24, r: 20 },
    { x: 616, r: 24 },
  ];

  return (
    <svg className={styles.batiment} viewBox="0 0 640 300" fill="none" aria-hidden="true" focusable="false">
      <g>{fenetres}</g>
      <g stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round">
        {traits}
      </g>
      {arbres.map(({ x, r }, i) => (
        <g key={x} className={styles.arbre} style={plage({ a: 74 + i * 4, b: 86 + i * 4 })}>
          <line x1={x} y1={SOL} x2={x} y2={SOL - 28} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <circle cx={x} cy={SOL - 28 - r} r={r} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </svg>
  );
}
