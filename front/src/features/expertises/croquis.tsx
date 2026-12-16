import type { CSSProperties } from "react";
import styles from "./croquis.module.css";

/*
 * Un croquis au trait par prestation, dessiné comme une planche : il illustre le métier, il ne
 * représente aucun projet de KAÏA. Les traits sont listés dans l'ordre où ils se tracent : en
 * entrant à l'écran (data-revele, components/revelation), chacun se dessine après le précédent.
 * Sans mouvement, le dessin est simplement posé.
 * Tout est en <path> avec pathLength=1, pour que le tracé dure le même temps quelle que soit la longueur.
 */

type Ton = "trait" | "fin" | "bleu" | "vert" | "plein";
type Trait = readonly [d: string, ton?: Ton];

const rect = (x: number, y: number, l: number, h: number) => `M${x} ${y}h${l}v${h}h${-l}Z`;
const rond = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const pas = (debut: number, fin: number, ecart: number) => Array.from({ length: Math.floor((fin - debut) / ecart) + 1 }, (_, k) => debut + k * ecart);
const serie = (valeurs: readonly number[], trace: (v: number) => string, ton?: Ton): Trait[] => valeurs.map((v) => [trace(v), ton]);

/** Le sol commun aux croquis, avec ses hachures. */
const sol = (y = 300): Trait[] => [[`M16 ${y}H464`], ...serie(pas(28, 452, 24), (x) => `M${x} ${y + 2}l-10 12`, "fin")];

const DESSINS: Record<string, Trait[]> = {
  // Une façade : deux volumes, une dalle débordante, des brise-soleil, un arbre.
  architecture: [
    ...sol(),
    [rect(80, 150, 190, 150)],
    [rect(140, 86, 250, 64)],
    [rect(128, 78, 274, 8), "plein"],
    [rect(100, 180, 48, 62)],
    [rect(168, 180, 48, 62)],
    [rect(236, 214, 24, 86)],
    ...serie(pas(176, 356, 15), (x) => `M${x} 98v40`, "bleu"),
    [rect(270, 252, 140, 48)],
    ["M282 252c10-14 22-14 32 0s22 14 32 0 22-14 32 0 22 14 26 0", "vert"],
    ["M436 300v-56"],
    [rond(436, 226, 22), "vert"],
  ],

  // Un portique : fondations, poteaux, poutre armée, dalle, charges et cote.
  "etude-genie-civil": [
    ...sol(),
    [rect(92, 318, 56, 22)],
    [rect(332, 318, 56, 22)],
    [rect(110, 128, 20, 190)],
    [rect(350, 128, 20, 190)],
    [rect(86, 100, 308, 28)],
    [rect(56, 88, 368, 12), "plein"],
    ["M94 106H386", "fin"],
    ["M94 122H386", "fin"],
    ...serie(pas(140, 340, 20), (x) => `M${x} 104v20`, "fin"),
    ...serie([170, 240, 310], (x) => `M${x} 26v48M${x - 6} 66l6 8 6-8`, "bleu"),
    ["M130 156H350M130 150v12M350 150v12", "vert"],
  ],

  // Un planning : des tâches qui se chevauchent, deux jalons, la ligne du jour.
  "management-projets-construction": [
    ["M60 52V300H452"],
    ...serie(pas(120, 420, 60), (x) => `M${x} 60V300`, "fin"),
    [rect(80, 78, 120, 20)],
    [rect(140, 120, 150, 20)],
    [rect(200, 162, 160, 20), "plein"],
    [rect(250, 204, 150, 20)],
    [rect(330, 246, 100, 20)],
    ["M290 120l9 10-9 10-9-10Z", "vert"],
    ["M400 204l9 10-9 10-9-10Z", "vert"],
    ["M276 40V316", "bleu"],
  ],

  // Un plan masse : deux voies, une place, des îlots, une rivière, des arbres.
  "urbanisme-amenagement-territorial": [
    [rect(36, 36, 408, 288)],
    ["M36 148H444M36 172H444"],
    ["M196 36V324M220 36V324"],
    [rond(208, 160, 30), "bleu"],
    ...(
      [
        [52, 52, 60, 40],
        [124, 52, 56, 80],
        [52, 104, 60, 28],
        [236, 52, 90, 36],
        [338, 52, 90, 80],
        [236, 100, 90, 32],
        [52, 188, 128, 44],
        [52, 244, 60, 32],
        [124, 244, 56, 32],
        [236, 188, 70, 70],
        [318, 188, 110, 40],
      ] as const
    ).map(([x, y, l, h]): Trait => [rect(x, y, l, h), "fin"]),
    ["M36 298C130 262 250 338 444 284", "bleu"],
    ...serie(pas(240, 420, 30), (x) => rond(x, 160, 5), "vert"),
    [rect(318, 240, 110, 34), "vert"],
  ],

  // Une façade à arcades, et un échafaudage le long d'un côté : on entretient, on restaure.
  "gestion-patrimoine": [
    ...sol(),
    ["M60 100L230 52 400 100"],
    ["M50 110H410M56 100H404"],
    [rect(60, 110, 340, 190)],
    ...serie([130, 230, 330], (cx) => `M${cx - 32} 300V214a32 32 0 0 1 64 0V300`),
    ...serie([130, 230, 330], (cx) => rect(cx - 14, 130, 28, 38), "fin"),
    ["M416 60V300M452 60V300", "vert"],
    ...serie([100, 160, 220, 280], (y) => `M416 ${y}H452`, "vert"),
    ["M416 100L452 160M452 160L416 220M416 220L452 280", "vert"],
  ],

  // Des échantillons (cube, cylindre, brique) et une courbe d'essai.
  "recherche-innovation-developpement": [
    ...sol(320),
    ["M56 262l40-20 40 20-40 20Z"],
    ["M56 262v44l40 20v-44M136 262v44l-40 20"],
    ["M168 252a30 10 0 1 0 60 0a30 10 0 1 0-60 0"],
    ["M168 252v62a30 10 0 0 0 60 0v-62"],
    [rect(258, 280, 120, 40)],
    ...serie([290, 318, 346], (x) => rond(x, 300, 7), "fin"),
    ["M256 40V200H448"],
    ["M264 188C312 182 330 76 440 62", "bleu"],
    ...(
      [
        [288, 182],
        [332, 128],
        [374, 84],
        [430, 64],
      ] as const
    ).map(([x, y]): Trait => [rond(x, y, 4), "vert"]),
    ["M60 60h120M60 84h88M60 108h104", "fin"],
  ],

  // Un écran : un plan, un graphique, une barre d'avancement, un pointeur.
  "solutions-digitales": [
    [rect(90, 50, 300, 200)],
    [rect(104, 64, 272, 172), "fin"],
    ["M56 278H424L398 250H82Z"],
    [rect(104, 64, 58, 172), "fin"],
    ...serie([88, 108, 128, 148], (y) => `M116 ${y}h34`, "fin"),
    [rect(178, 82, 96, 70)],
    ["M178 116h52v36M230 82v34", "fin"],
    ...(
      [
        [296, 40],
        [316, 58],
        [336, 30],
        [356, 66],
      ] as const
    ).map(([x, h]): Trait => [rect(x, 152 - h, 12, h), "bleu"]),
    [rect(178, 180, 182, 10), "fin"],
    [rect(178, 180, 120, 10), "plein"],
    ["M312 196v28l8-8 7 13 6-3-7-13h11Z", "vert"],
  ],

  // Un tableau sur chevalet, un croquis expliqué, une baguette, des places.
  "formation-expertise-conseil": [
    [rect(100, 40, 280, 170)],
    ["M150 210l-34 110M330 210l34 110M240 210v110"],
    ["M140 176h96v-56l-48-34-48 34Z", "bleu"],
    ["M170 176v-30h36v30", "fin"],
    ["M262 96h90M262 120h70M262 144h82M262 168h56", "fin"],
    ["M420 318L332 150", "vert"],
    ...serie([110, 210, 310], (x) => rect(x, 336, 60, 8), "fin"),
  ],

  /* ---------- Les engagements de l'agence (page L'agence) ---------- */

  // Écouter avant de dessiner : le carnet du programme, puis le plan qui en naît.
  ecouter: [
    [rect(48, 56, 150, 236)],
    ["M48 92H198", "fin"],
    ...serie(pas(122, 266, 24), (y) => `M76 ${y}h${(y - 122) % 48 ? 72 : 100}`, "fin"),
    ...serie([122, 170, 218, 266], (y) => rond(64, y, 3), "vert"),
    ["M218 174h46M252 162l12 12-12 12", "bleu"],
    [rect(288, 72, 160, 204)],
    ["M288 172H376M376 72V230M376 254V276", "fin"],
    ["M408 172V276", "fin"],
    [rect(300, 84, 64, 76), "plein"],
  ],

  // Dire les choses clairement : une façade cotée, chaque mesure annoncée.
  clarte: [
    ...sol(286),
    [rect(110, 120, 260, 166)],
    ["M110 120L240 64 370 120"],
    ...serie([150, 290], (x) => rect(x, 168, 40, 52), "fin"),
    [rect(222, 214, 36, 72)],
    ["M110 30H370M110 20v20M370 20v20", "bleu"],
    ["M118 30l-8-4v8ZM362 30l8-4v8Z", "bleu"],
    ["M420 120V286M410 120h20M410 286h20", "vert"],
  ],

  // Tenir le fil jusqu'au chantier : niveau par niveau, le fil à plomb ne dévie pas.
  fil: [
    ...sol(306),
    ...serie([244, 182, 120], (y) => `M90 ${y}H330`),
    ...serie([90, 210, 330], (x) => `M${x} 306V120`),
    ...serie([244, 182, 120], (y) => `M80 ${y}h-22M58 ${y - 6}v12`, "fin"),
    ["M386 40H430M408 40V258", "vert"],
    ["M408 258l-12 18 12 18 12-18Z", "vert"],
    ...serie([120, 182, 244], (y) => `M340 ${y}H396`, "bleu"),
  ],

  // Construire pour durer : un débord qui protège du soleil, des fondations sous le sol.
  durer: [
    ...sol(250),
    [rect(70, 112, 300, 12), "plein"],
    [rect(100, 124, 240, 126)],
    ...serie([140, 260], (x) => rect(x, 160, 40, 56), "fin"),
    ...serie([110, 310], (x) => rect(x, 266, 20, 50), "fin"),
    ["M100 316H340", "fin"],
    [rond(404, 64, 22), "vert"],
    ...serie(
      pas(0, 7, 1),
      (k) => {
        const a = (k * Math.PI) / 4;
        const point = (r: number) => `${(404 + r * Math.cos(a)).toFixed(1)} ${(64 + r * Math.sin(a)).toFixed(1)}`;
        return `M${point(30)}L${point(40)}`;
      },
      "vert",
    ),
    ["M380 92L330 148", "bleu"],
  ],
};

export function Croquis({ slug, className, immediat = false }: { slug: string; className?: string; immediat?: boolean }) {
  const traits = DESSINS[slug];
  if (!traits) return null;
  return (
    <svg
      viewBox="0 0 480 360"
      className={`${styles.croquis} ${className ?? ""}`}
      data-revele={immediat ? undefined : "croquis"}
      data-vu={immediat ? "" : undefined}
      aria-hidden="true"
      fill="none"
    >
      {traits.map(([d, ton = "trait"], i) => (
        <path key={i} d={d} pathLength={1} className={styles[ton]} style={{ "--i": i, "--n": traits.length } as CSSProperties} />
      ))}
    </svg>
  );
}
