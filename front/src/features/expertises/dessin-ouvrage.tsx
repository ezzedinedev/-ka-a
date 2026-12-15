import { useId } from "react";
import styles from "./orientation.module.css";

const serie = (nombre: number) => Array.from({ length: nombre }, (_, i) => i);
type Point = [number, number, number];

// Vue axonométrique du même ouvrage, du plan de masse au détail des façades.
function projeter([x, y, z]: Point) {
  return [275 + 24 * x - 20 * y, 178 + 10 * x + 12 * y - 24 * z].join(",");
}
function ligne(...sommets: Point[]) {
  return "M" + sommets.map(projeter).join("L");
}
function plan(x: number, y: number, z: number, l: number, p: number) {
  return ligne([x, y, z], [x + l, y, z], [x + l, y + p, z], [x, y + p, z]) + "Z";
}

function Arbre({ x, y, taille }: { x: number; y: number; taille: number }) {
  return (
    <g transform={`translate(${projeter([x, y, 0])}) scale(${taille})`} strokeWidth="1">
      <path d="M-17 -1Q-2 -7 17 0Q3 6 -17 -1ZM0 0V-39M0 -23l-10-11M0 -17l11-14" />
      <path d="M2-15C-13-14-23-26-19-33C-27-46-17-53-12-54C-7-68 15-62 16-51C27-45 21-29 18-26Q16-17 2-15Z" />
      <path opacity=".56" d="M-16-37Q-12-25-5-23M-9-48Q-8-32 1-28M4-34L10-41M3-23Q12-26 15-37" />
    </g>
  );
}

function Etage({ z, structure, lames, ouvert }: { z: number; structure: boolean; lames: boolean; ouvert: boolean }) {
  const h = 3.15;
  return (
    <g transform={`translate(0 ${-24 * z})`}>
      <path d={plan(0, 0, 0, 11, 7)} className={styles.fond} />
      <g opacity=".58" strokeDasharray="4 5">
        <path d={ligne([0, 7, 0], [0, 0, 0], [11, 0, 0])} />
        <path d={ligne([0, 0, 0], [0, 0, h])} />
      </g>
      <path d={ligne([3, 0, 0], [3, 5, 0], [6, 5, 0], [6, 0, 0], [6, 2, 0], [11, 2, 0])} />
      {serie(11).map((i) => (
        <path key={i} d={ligne([6 + 0.35 * i, 0, 0], [6 + 0.35 * i, 2, 0])} />
      ))}
      {serie(4).map((i) => (
        <path key={i} strokeWidth="2.4" d={ligne([3.5 * i + 0.25, 7, 0], [3.5 * i + 0.25, 7, h])} />
      ))}
      {serie(3).map((i) => (
        <path key={i} strokeWidth="2.1" d={ligne([11, 3.25 * i + 0.2, 0], [11, 3.25 * i + 0.2, h])} />
      ))}
      {!structure && (
        <>
          <g transform="matrix(24 10 0 -24 135 262)" strokeWidth=".04">
            <rect width="11" height={h} className={styles.fond} />
            <rect x=".2" y=".2" width="10.6" height="2.75" fill="currentColor" fillOpacity=".08" />
            {serie(10).map((i) => (
              <path key={i} d={`M${i + 0.6} .2v2.75`} />
            ))}
            <path d="M.2 2.5H10.8M0 0H11" />
            <path d="M1 1.2l.45.66M1.2 1.2l.45.66M9 1.2l.45.66M9.2 1.2l.45.66" opacity=".65" />
            {lames && serie(18).map((i) => <path key={i} strokeWidth=".084" d={`M${3.45 + i * 0.2} 0v3.15`} />)}
          </g>
          <g transform="matrix(-20 12 0 -24 539 288)" strokeWidth=".044">
            <rect width="7" height={h} className={styles.fond} />
            <rect x=".22" y=".22" width="6.56" height="2.7" />
            {serie(7).map((i) => (
              <path key={i} d={`M${i + 0.55} .2v2.75`} />
            ))}
            <path d="M.22 2.4H6.8" />
            {serie(16).map((i) => (
              <path key={i} strokeWidth=".072" d={`M${0.2 + i * 0.16} .22v2.78`} />
            ))}
          </g>
        </>
      )}
      <path
        d={ligne([-0.5, 7.5, h], [11.5, 7.5, h], [11.5, -0.5, h], [11.5, -0.5, h + 0.28], [11.5, 7.5, h + 0.28], [-0.5, 7.5, h + 0.28]) + "Z"}
        className={styles.fond}
      />
      <path d={plan(-0.5, -0.5, h + 0.28, 12, 8)} className={styles.fond} />
      {ouvert ? (
        <path
          d={ligne(
            [0, 0, h + 0.28],
            [11, 0, h + 0.28],
            [11, 7, h + 0.28],
            [0, 7, h + 0.28],
            [0, 0, h + 0.28],
            [4, 0, h + 0.28],
            [4, 5, h + 0.28],
            [7, 5, h + 0.28],
            [7, 0, h + 0.28],
          )}
        />
      ) : (
        <>
          <path d={plan(-0.24, -0.24, h + 0.28, 11.48, 7.48)} />
          {serie(17).map((i) => (
            <path key={i} opacity=".6" d={ligne([1 + i * 0.23, 0.1, h + 0.28], [1 + i * 0.23, 6.86, h + 0.28])} />
          ))}
        </>
      )}
    </g>
  );
}

export function DessinOuvrage({ slug }: { slug: string }) {
  const id = useId();
  const structure = slug === "etude-genie-civil";
  const quartier = slug === "urbanisme-amenagement-territorial";
  const chantier = slug === "management-projets-construction";
  const eclate = structure || slug === "formation-expertise-conseil";
  const numerique = slug === "solutions-digitales";
  const detail = slug === "gestion-patrimoine" || slug === "recherche-innovation-developpement";
  return (
    <svg
      className={styles.dessin}
      viewBox="0 0 670 500"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={id}>
          <circle cx="416" cy="247" r="106" />
        </clipPath>
      </defs>
      <g opacity=".27" strokeWidth=".85">
        {[-1, 0, 11, 12].map((i) => (
          <path key={i} d={ligne([i, -5, 0], [i, 13, 0])} />
        ))}
        {[-1, 0, 7, 8, 10].map((i) => (
          <path key={i} d={ligne([-4, i, 0], [16, i, 0])} />
        ))}
        <path d="M135 42V378 M399 68V468 M539 75V405 M54 178H618 M17 288H657" />
      </g>
      <g className={styles.calque} key={slug}>
        {quartier && (
          <g opacity=".9">{serie(5).flatMap((i) => serie(4).map((j) => <path key={i + "-" + j} d={plan(-9 + i * 6, -6 + j * 5, 0, 5.35, 4.44)} />))}</g>
        )}
        <g transform={quartier ? "translate(130 116) scale(.61)" : eclate ? "translate(60 70) scale(.82)" : "translate(22 22) scale(.935)"}>
          <path d={plan(-1.5, -1.5, 0, 14, 12)} className={styles.fond} />
          <path d={plan(-1.2, -1.2, 0, 13.4, 11.4)} opacity=".7" />
          {serie(7).map((i) => (
            <path key={i} d={plan(7.4 + i * 0.63, 7.28, 0, 0.49, 2.47)} />
          ))}
          <path d={plan(0.1, 7.62, 0, 6.7, 2)} />
          {serie(6).map((i) => (
            <path key={i} opacity=".55" d={ligne([0.23, 7.86 + i * 0.26, 0], [6.65, 7.86 + i * 0.26, 0])} />
          ))}
          <Arbre x={-1} y={1} taille={1.46} />
          <Etage z={0} structure={structure} lames={false} ouvert={chantier} />
          {eclate && <path strokeDasharray="3 5" d="M135 180V127M399 290V237M539 206V153" />}
          <Etage z={eclate ? 5.65 : 3.43} structure={structure || chantier} lames={!numerique} ouvert={eclate || numerique} />
          <Arbre x={-0.45} y={8.34} taille={1.46} />
          <Arbre x={11.9} y={2} taille={1.2} />
          <Arbre x={11.84} y={3.93} taille={0.8} />
          <g opacity=".78" strokeWidth=".85">
            <path d="M55 312l264 110m-264-116v12m264 98v12M48 316l14-8m250 118 14-8M579 264V99M572 264h14m-14-165h14m-11 4 8-8m-8 173 8-8" />
          </g>
        </g>
        {chantier && (
          <g strokeWidth="1.4">
            <path d="M94 267V69L103 18L112 69V267M33 68H393L382 55H33ZM36 53L103 18L310 55M326 69V143l-5 6 5 6 5-6" />
            {serie(11).map((i) => (
              <path key={i} d={`M94 ${69 + i * 18}l18 18m0-18-18 18`} />
            ))}
            {serie(13).map((i) => (
              <path key={i} d={`M${33 + i * 26} 68l13-13 13 13`} />
            ))}
          </g>
        )}
        {numerique && (
          <g strokeDasharray="5 3" opacity=".8">
            {serie(9).map((i) => (
              <path key={i} d={plan(-0.5, -0.5, -0.7 + i * 1.13, 12, 8)} />
            ))}
          </g>
        )}
        {detail && (
          <>
            <circle cx="416" cy="247" r="112" className={styles.fond} />
            <g clipPath={`url(#${id})`}>
              {slug === "gestion-patrimoine" ? (
                <g transform="translate(-303 -228) scale(2.2)">
                  <Etage z={0} structure={false} lames={false} ouvert={false} />
                  <Etage z={3.43} structure={false} lames ouvert={false} />
                </g>
              ) : (
                <g transform="translate(416 247)" strokeWidth="1.7">
                  {serie(4).map((i) => (
                    <g key={i} transform={`translate(0 ${54 - 36 * i})`}>
                      <path d="M-78 0L-9 32L78 -5V5L-9 42L-78 10Z" className={styles.fond} />
                      <path d="M-78 0L9 -37L78 -5L-9 32Z" className={styles.fond} />
                      <path d="M-9 32V42" />
                      {serie(11).map((j) => (
                        <path key={j} strokeWidth="1" opacity=".8" d={`M${-74 + j * 6} ${2 + j * 2.78}l87 -37`} />
                      ))}
                    </g>
                  ))}
                </g>
              )}
            </g>
            <path d="M495 326l69 69" strokeWidth="5" />
          </>
        )}
      </g>
    </svg>
  );
}
