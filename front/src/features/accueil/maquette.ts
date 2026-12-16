/**
 * « Du plan au bâtiment » : une maquette blanche, générique, qui se construit au fil de la démarche.
 * Ce n'est pas un projet de KAÏA : c'est un schéma en volume, à la manière des maquettes d'étude.
 *
 *   s = 0  Étudier      le terrain naturel en relief, ses courbes de niveau, la course du soleil
 *   s = 1  Concevoir    vue en plan : murs, cloisons, trame structurelle, arêtes du volume
 *   s = 2  Construire   terrassement, la grue se dresse, planchers et poteaux montent niveau par niveau
 *   s = 3  Suivre       un plan de relevé balaie le bâtiment, brise-soleil et points de suivi
 *   s = 4  Faire vivre  la grue est démontée, le soir tombe, les fenêtres s'éclairent, les arbres poussent
 *
 * Module chargé à la demande ; rendu seulement pendant un mouvement, arrêté hors écran.
 */
import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { preparerScene } from "./preparer-scene";

export type OptionsMaquette = {
  doux: boolean;
  onEtape: (i: number) => void;
  onPerte: () => void;
  /** Largeur (px) occupée à gauche de la toile par le texte ; 0 si rien n'est posé. */
  gauche?: () => number;
};

export type Maquette = {
  /** Avancement de la démarche, de 0 (Étudier) à 1 (Faire vivre), lu sur le défilement. */
  suivre: (p: number) => void;
  mesurer: () => void;
  detruire: () => void;
  /** Tenue quand les shaders sont compilés : la maquette peut remplacer son image de repli. */
  prete: Promise<void>;
};

const NUIT = "#0b1a4a";
const BLANC = "#f3f1ec";
const VERT = "#5aae3e";
const NB = 5; // étapes

/* Le bâtiment : trois niveaux pleins et un attique en retrait. */
const LARG = 14;
const PROF = 9;
const HN = 3.2;
const DALLE = 0.3;
const ATTIQUE = { x0: -7, x1: 1 };

const amorti = (v: number, dt: number) => 1 - Math.exp(-v * dt);
const borne = (x: number) => Math.min(1, Math.max(0, x));
const lisse = (a: number, b: number, x: number) => {
  const t = borne((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const sortie = (t: number) => 1 - Math.pow(1 - t, 3);

/* Le terrain naturel : une colline douce, dont les courbes de niveau sont des isolignes exactes. */
const COLLINE = { x: -2, z: 1, e: 0.72, h: 3.6 };
const forme = (t: number) => 1 + 0.08 * Math.sin(3 * t) + 0.05 * Math.cos(5 * t);
function altitude(x: number, z: number) {
  const u = x - COLLINE.x;
  const v = (z - COLLINE.z) / COLLINE.e;
  const d = Math.hypot(u, v) / forme(Math.atan2(v, u));
  const t = borne(1 - ((d - 5) / 3.4 + 1) / 6);
  return COLLINE.h * t * t * (3 - 2 * t);
}

/** Interpolation d'une suite de valeurs, une par étape. */
const cle = (valeurs: number[], s: number) => {
  const i = Math.min(valeurs.length - 2, Math.max(0, Math.floor(s)));
  const t = borne(s - i);
  return valeurs[i] + (valeurs[i + 1] - valeurs[i]) * t;
};

/** Rassemble les arêtes de plusieurs boîtes en un seul trait, pour le dessiner dans l'ordre. */
function aretes(boites: { l: number; h: number; p: number; x: number; y: number; z: number }[]) {
  const pts: number[] = [];
  for (const b of boites) {
    const e = new EdgesGeometry(new BoxGeometry(b.l, b.h, b.p));
    const a = e.attributes.position;
    for (let k = 0; k < a.count; k++) pts.push(a.getX(k) + b.x, a.getY(k) + b.y, a.getZ(k) + b.z);
    e.dispose();
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pts, 3));
  return g;
}

export function creerMaquette(canvas: HTMLCanvasElement, o: OptionsMaquette): Maquette {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color(NUIT);
  const camera = new PerspectiveCamera(32, 1, 0.5, 200);
  const cible = new Vector3(0.5, 5.2, 0);

  const ciel = new HemisphereLight("#ffffff", "#24356e", 1.5);
  scene.add(ciel);
  const soleil = new DirectionalLight("#ffffff", 1.8);
  soleil.position.set(-14, 22, 12);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024);
  Object.assign(soleil.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
  soleil.shadow.bias = -0.0005;
  scene.add(soleil);

  const jetables: { dispose: () => void }[] = [];
  const garder = <T extends { dispose: () => void }>(x: T) => (jetables.push(x), x);
  const maquette = new Group();
  scene.add(maquette);

  /* ---------- Le papier : un maillage d'un mètre, qui épouse le relief du terrain naturel ---------- */
  const sol = new Mesh(garder(new PlaneGeometry(80, 80)), garder(new ShadowMaterial({ opacity: 0.32 })));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);

  const nuit = new Color(NUIT);
  const crepuscule = new Color("#060f30");
  const blanc = new Color("#ffffff");
  const base: number[] = []; // x, z, altitude de chaque sommet du maillage
  const ligne = (x0: number, z0: number, x1: number, z1: number) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) * 2);
    for (let j = 0; j < n; j++)
      for (const t of [j / n, (j + 1) / n]) {
        const x = x0 + (x1 - x0) * t;
        const z = z0 + (z1 - z0) * t;
        base.push(x, z, altitude(x, z));
      }
  };
  for (let c = -40; c <= 40; c++) {
    ligne(c, -40, c, 40);
    ligne(-40, c, 40, c);
  }
  const nbMaillage = base.length / 3;
  const posMaillage = new Float32Array(nbMaillage * 3);
  const couleurMaillage = new Float32Array(nbMaillage * 3);
  const geoMaillage = garder(new BufferGeometry());
  geoMaillage.setAttribute("position", new Float32BufferAttribute(posMaillage, 3));
  geoMaillage.setAttribute("color", new Float32BufferAttribute(couleurMaillage, 3));
  const maillage = new LineSegments(geoMaillage, garder(new LineBasicMaterial({ vertexColors: true })));
  maillage.position.y = -0.02;
  scene.add(maillage);

  /* ---------- Étudier : parcelle, courbes de niveau, course du soleil ---------- */
  const matParcelle = garder(new LineDashedMaterial({ color: "#ffffff", dashSize: 0.6, gapSize: 0.4, transparent: true, opacity: 0.55 }));
  const parcelle = new LineLoop(
    garder(new BufferGeometry().setFromPoints([new Vector3(-13, 0.02, -9), new Vector3(13, 0.02, -9), new Vector3(13, 0.02, 9), new Vector3(-13, 0.02, 9)])),
    matParcelle,
  );
  parcelle.computeLineDistances();
  maquette.add(parcelle);

  // Les courbes de niveau sont les isolignes exactes du relief (k = 0 près du sommet).
  const matCourbes = garder(new LineBasicMaterial({ color: "#8fa6e8", transparent: true, opacity: 0.7 }));
  const hauteursCourbes: number[] = [];
  const courbes = [0, 1, 2, 3, 4].map((k) => {
    const d = 5 + 3.4 * k;
    const pts: Vector3[] = [];
    for (let j = 0; j <= 160; j++) {
      const t = (j / 160) * Math.PI * 2;
      pts.push(new Vector3(COLLINE.x + Math.cos(t) * d * forme(t), 0, COLLINE.z + Math.sin(t) * d * forme(t) * COLLINE.e));
    }
    hauteursCourbes.push(altitude(pts[0].x, pts[0].z) + 0.03);
    const l = new Line(garder(new BufferGeometry().setFromPoints(pts)), matCourbes);
    maquette.add(l);
    return l;
  });

  let reliefPose = -1;
  /** Relief du terrain : 1 = terrain naturel, 0 = terrassé. Ne recalcule que si la valeur change. */
  const poserRelief = (relief: number) => {
    if (Math.abs(relief - reliefPose) < 1e-3) return;
    reliefPose = relief;
    const c = new Color();
    for (let k = 0; k < nbMaillage; k++) {
      const h = base[k * 3 + 2] * relief;
      posMaillage.set([base[k * 3], h, base[k * 3 + 1]], k * 3);
      c.copy(nuit).lerp(blanc, 0.06 + 0.3 * (h / COLLINE.h));
      couleurMaillage.set([c.r, c.g, c.b], k * 3);
    }
    geoMaillage.attributes.position.needsUpdate = true;
    geoMaillage.attributes.color.needsUpdate = true;
    courbes.forEach((l, k) => (l.position.y = Math.max(0.02, hauteursCourbes[k] * relief)));
  };

  // La course du soleil, d'est en ouest, et le soleil posé dessus.
  const matCourse = garder(new LineDashedMaterial({ color: "#ffd28a", dashSize: 0.5, gapSize: 0.45, transparent: true, opacity: 0.8 }));
  const ptsCourse: Vector3[] = [];
  for (let j = 0; j <= 64; j++) {
    const t = (j / 64) * Math.PI;
    ptsCourse.push(new Vector3(-Math.cos(t) * 17, 0.3 + Math.sin(t) * 12, -1.5 - Math.sin(t) * 5));
  }
  const course = new Line(garder(new BufferGeometry().setFromPoints(ptsCourse)), matCourse);
  course.computeLineDistances();
  maquette.add(course);
  const matAstre = garder(new MeshBasicMaterial({ color: "#ffd28a", transparent: true }));
  const astre = new Mesh(garder(new SphereGeometry(0.6, 24, 16)), matAstre);
  astre.position.copy(ptsCourse[22]);
  maquette.add(astre);

  /* ---------- Concevoir : la trame structurelle (axes) puis les arêtes du volume ---------- */
  const axesX = [-LARG / 2, -LARG / 6, LARG / 6, LARG / 2];
  const axesZ = [-PROF / 2, 0, PROF / 2];
  const ptsAxes: number[] = [];
  for (const x of axesX) ptsAxes.push(x, 0.03, -PROF / 2 - 2.2, x, 0.03, PROF / 2 + 2.2);
  for (const z of axesZ) ptsAxes.push(-LARG / 2 - 2.2, 0.03, z, LARG / 2 + 2.2, 0.03, z);
  const geoAxes = garder(new BufferGeometry());
  geoAxes.setAttribute("position", new Float32BufferAttribute(ptsAxes, 3));
  const matAxes = garder(new LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7 }));
  const axes = new LineSegments(geoAxes, matAxes);
  maquette.add(axes);
  const nbAxes = ptsAxes.length / 3;

  // Le plan du rez-de-chaussée : murs de façade, puis cloisons.
  const ptsPlan: number[] = [];
  const mur = (x0: number, z0: number, x1: number, z1: number) => ptsPlan.push(x0, 0.05, z0, x1, 0.05, z1);
  const [gx, dx, az, bz] = [-LARG / 2, LARG / 2, -PROF / 2, PROF / 2];
  mur(gx, az, dx, az);
  mur(dx, az, dx, bz);
  mur(dx, bz, gx, bz);
  mur(gx, bz, gx, az);
  mur(-LARG / 6, az, -LARG / 6, 1.2);
  mur(gx, 1.2, -LARG / 6 - 1.1, 1.2);
  mur(-LARG / 6, 0, LARG / 2, 0);
  mur(LARG / 6 + 2.3, 0, LARG / 6 + 2.3, bz);
  mur(LARG / 6, az, LARG / 6, -1.4);
  const geoPlan = garder(new BufferGeometry());
  geoPlan.setAttribute("position", new Float32BufferAttribute(ptsPlan, 3));
  const matPlan = garder(new LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.95 }));
  maquette.add(new LineSegments(geoPlan, matPlan));
  const nbPlan = ptsPlan.length / 3;

  const boitesNiveaux = [0, 1, 2].map((k) => ({ l: LARG, h: HN, p: PROF, x: 0, y: k * HN + HN / 2, z: 0 }));
  boitesNiveaux.push({
    l: ATTIQUE.x1 - ATTIQUE.x0,
    h: HN,
    p: PROF,
    x: (ATTIQUE.x0 + ATTIQUE.x1) / 2,
    y: 3 * HN + HN / 2,
    z: 0,
  });
  const geoFil = garder(aretes(boitesNiveaux));
  const matFil = garder(new LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 }));
  const fil = new LineSegments(geoFil, matFil);
  maquette.add(fil);
  const nbFil = geoFil.attributes.position.count;

  /* ---------- Construire : planchers et poteaux, niveau par niveau ---------- */
  const matBlanc = garder(new MeshStandardMaterial({ color: BLANC, roughness: 0.9 }));
  const geoPoteau = garder(new BoxGeometry(0.4, 1, 0.4));
  type Niveau = { dalle: Mesh; poteaux: Mesh[]; hauteur: number };
  const niveaux: Niveau[] = [];
  const poser = (m: Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    maquette.add(m);
    return m;
  };
  for (let k = 0; k <= 4; k++) {
    const attique = k === 4;
    const l = attique ? ATTIQUE.x1 - ATTIQUE.x0 : LARG;
    const x = attique ? (ATTIQUE.x0 + ATTIQUE.x1) / 2 : 0;
    const dalle = poser(new Mesh(garder(new BoxGeometry(l + 0.4, DALLE, PROF + 0.4)), matBlanc));
    dalle.position.set(x, k * HN + DALLE / 2, 0);
    const poteaux: Mesh[] = [];
    if (k < 4) {
      const xs = k === 3 ? [ATTIQUE.x0 + 0.3, (ATTIQUE.x0 + ATTIQUE.x1) / 2, ATTIQUE.x1 - 0.3] : axesX.map((a) => a - Math.sign(a) * 0.3);
      for (const px of xs)
        for (const pz of [-PROF / 2 + 0.3, PROF / 2 - 0.3]) {
          const p = poser(new Mesh(geoPoteau, matBlanc));
          p.position.set(px, k * HN + DALLE, pz);
          poteaux.push(p);
        }
    }
    niveaux.push({ dalle, poteaux, hauteur: HN - DALLE });
  }

  /* ---------- Suivre : vitrages, brise-soleil, points de suivi ---------- */
  const matVitre = garder(
    new MeshStandardMaterial({ color: "#c9d6f5", roughness: 0.2, transparent: true, opacity: 0, emissive: "#ffcf8a", emissiveIntensity: 0 }),
  );
  const vitrages: Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    const attique = k === 3;
    const l = (attique ? ATTIQUE.x1 - ATTIQUE.x0 : LARG) - 1;
    const x = attique ? (ATTIQUE.x0 + ATTIQUE.x1) / 2 : 0;
    const v = new Mesh(garder(new BoxGeometry(l, HN - DALLE - 0.1, PROF - 1)), matVitre);
    v.position.set(x, k * HN + DALLE + (HN - DALLE) / 2, 0);
    v.visible = false;
    maquette.add(v);
    vitrages.push(v);
  }

  const geoLame = garder(new BoxGeometry(0.12, HN - DALLE, 0.55));
  const lames: Mesh[] = [];
  for (let k = 1; k < 4; k++) {
    const x0 = k === 3 ? ATTIQUE.x0 + 0.4 : -LARG / 2 + 0.4;
    const x1 = k === 3 ? ATTIQUE.x1 - 0.4 : LARG / 2 - 0.4;
    for (let x = x0; x <= x1 + 1e-6; x += 0.7) {
      const lame = poser(new Mesh(geoLame, matBlanc));
      lame.position.set(x, k * HN + DALLE + (HN - DALLE) / 2, PROF / 2 + 0.45);
      lame.visible = false;
      lames.push(lame);
    }
  }

  const matPoint = garder(new MeshBasicMaterial({ color: VERT, transparent: true }));
  const matHalo = garder(new MeshBasicMaterial({ color: VERT, transparent: true, opacity: 0.3, depthWrite: false }));
  const geoPoint = garder(new SphereGeometry(0.28, 20, 12));
  const points = [
    new Vector3(-5, 1.6, PROF / 2 + 0.9),
    new Vector3(3.2, HN + 1.6, PROF / 2 + 0.9),
    new Vector3(LARG / 2 + 0.6, 2 * HN + 1.6, -1),
    new Vector3(-3, 4 * HN + 0.6, 1.5),
    new Vector3(5.5, 3 * HN + 0.6, 2),
  ].map((pos) => {
    const g = new Group();
    g.position.copy(pos);
    const coeur = new Mesh(geoPoint, matPoint);
    const halo = new Mesh(geoPoint, matHalo);
    g.add(coeur, halo);
    g.visible = false;
    maquette.add(g);
    return { g, halo };
  });

  /* ---------- Construire : la grue à tour ---------- */
  const HM = 14.5; // hauteur du mât
  const matGrue = garder(new LineBasicMaterial({ color: "#cfd8f5" }));
  /** Treillis de section a, de longueur l le long de +y : quatre membrures et des diagonales. */
  const treillis = (l: number, a: number) => {
    const p: number[] = [];
    const h = a / 2;
    const coins = [
      [-h, -h],
      [h, -h],
      [h, h],
      [-h, h],
    ];
    for (const [x, z] of coins) p.push(x, 0, z, x, l, z);
    for (let y = 0; y < l - 1e-6; y += a) {
      const y2 = Math.min(l, y + a);
      for (let c = 0; c < 4; c++) {
        const [x0, z0] = coins[c];
        const [x1, z1] = coins[(c + 1) % 4];
        p.push(x0, y, z0, x1, y2, z1, x0, y2, z0, x1, y2, z1);
      }
    }
    const g = garder(new BufferGeometry());
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    return new LineSegments(g, matGrue);
  };
  const ombrer = (m: Mesh) => {
    m.castShadow = true;
    return m;
  };
  const grue = new Group();
  grue.position.set(9.6, 0, -6.6);
  maquette.add(grue);
  const mat = treillis(HM, 0.9);
  grue.add(mat);
  const tete = new Group(); // cabine, flèche, contre-flèche : tournent ensemble
  grue.add(tete);
  const cabine = ombrer(new Mesh(garder(new BoxGeometry(1.3, 1.1, 1.3)), matBlanc));
  cabine.position.set(0, 0.55, 0.9);
  tete.add(cabine);
  const fleche = treillis(11, 0.8);
  fleche.rotation.z = Math.PI / 2; // le long de -x
  fleche.position.y = 1.4;
  tete.add(fleche);
  const contre = treillis(4, 0.8);
  contre.rotation.z = -Math.PI / 2;
  contre.position.y = 1.4;
  tete.add(contre);
  const lest = ombrer(new Mesh(garder(new BoxGeometry(1.4, 1.2, 1)), matBlanc));
  lest.position.set(3.5, 1.0, 0);
  tete.add(lest);
  const geoTirants = garder(new BufferGeometry());
  geoTirants.setAttribute("position", new Float32BufferAttribute([0, 1.8, 0, 0, 4.2, 0, 0, 4.2, 0, -10.6, 1.8, 0, 0, 4.2, 0, 3.9, 1.8, 0], 3));
  tete.add(new LineSegments(geoTirants, matGrue));
  const posCable = new Float32Array(6);
  const geoCable = garder(new BufferGeometry());
  geoCable.setAttribute("position", new Float32BufferAttribute(posCable, 3));
  tete.add(new LineSegments(geoCable, matGrue));
  const charge = ombrer(new Mesh(garder(new BoxGeometry(1.2, 0.5, 0.8)), matBlanc));
  tete.add(charge);

  /* ---------- Suivre : le plan de relevé qui balaie le bâtiment ---------- */
  const geoReleve = garder(new PlaneGeometry(LARG + 2.6, PROF + 2.6));
  const matReleve = garder(new MeshBasicMaterial({ color: VERT, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }));
  const releve = new Mesh(geoReleve, matReleve);
  releve.rotation.x = -Math.PI / 2;
  maquette.add(releve);
  const matBordReleve = garder(new LineBasicMaterial({ color: VERT, transparent: true, opacity: 0 }));
  const bordReleve = new LineSegments(garder(new EdgesGeometry(geoReleve)), matBordReleve);
  bordReleve.rotation.x = -Math.PI / 2;
  maquette.add(bordReleve);

  /* ---------- Faire vivre : les arbres ---------- */
  const matTronc = garder(new MeshStandardMaterial({ color: "#d9d4c7", roughness: 1 }));
  const matFeuille = garder(new MeshStandardMaterial({ color: VERT, roughness: 0.8, flatShading: true }));
  const geoTronc = garder(new CylinderGeometry(0.12, 0.16, 1.4, 8));
  const geoFeuille = garder(new IcosahedronGeometry(1, 0));
  const arbres = [
    [-10.5, 5.5, 1.3],
    [-10, -6, 1.1],
    [10.5, 6.2, 1.45],
    [11, -2.5, 1.15],
    [4.5, 7.6, 1.2],
    [-3.5, 7.4, 1.35],
    [8, -7, 1],
  ].map(([x, z, r]) => {
    const g = new Group();
    g.position.set(x, 0, z);
    const tronc = new Mesh(geoTronc, matTronc);
    tronc.position.y = 0.7;
    const feuille = new Mesh(geoFeuille, matFeuille);
    feuille.position.y = 1.4 + r * 0.7;
    feuille.scale.setScalar(r);
    for (const m of [tronc, feuille]) m.castShadow = m.receiveShadow = true;
    g.add(tronc, feuille);
    g.scale.setScalar(0.001);
    g.visible = false;
    maquette.add(g);
    return g;
  });

  /* ---------- Caméra : du plan (vue du dessus) à la perspective ---------- */
  // Étudier : vue oblique sur le relief ; Concevoir : vue en plan ; puis la perspective.
  const POLAIRE = [0.82, 0.03, 1.0, 1.06, 1.12];
  const AZIMUT = [-0.55, -0.3, -0.62, -0.1, 0.42];
  const RAYON = [50, 44, 56, 54, 52];

  /* ---------- État et boucle ---------- */
  let s = 0;
  let sCible = 0;
  let etape = 0;
  let largeur = 1;
  let hauteur = 1;
  let recul = 1;
  let visible = false;
  let detruit = false;
  let compilee = false;
  let image = 0;
  let avant = 0;
  let derniereLumiere = -1;
  const souris = { x: 0, y: 0, cx: 0, cy: 0 };

  const demander = () => {
    if (!image && visible && !detruit) {
      if (!avant) avant = performance.now();
      image = requestAnimationFrame(boucle);
    }
  };

  function boucle(maintenant: number) {
    image = 0;
    const dt = Math.max(0, Math.min(0.05, (maintenant - avant) / 1000));
    avant = maintenant;
    let bouge = false;

    s += (sCible - s) * amorti(o.doux ? 60 : 7.5, dt);
    if (Math.abs(sCible - s) > 1e-4) bouge = true;
    else s = sCible;
    souris.cx += (souris.x - souris.cx) * amorti(3, dt);
    souris.cy += (souris.y - souris.cy) * amorti(3, dt);
    if (Math.abs(souris.x - souris.cx) + Math.abs(souris.y - souris.cy) > 1e-4) bouge = true;

    dessiner();
    if (bouge) demander();
    else avant = 0;
  }

  /** Met la maquette à l’état demandé par le défilement. */
  function dessiner() {
    const i = Math.round(s);
    if (i !== etape) {
      etape = i;
      o.onEtape(i);
    }

    // Étudier : relief, courbes de niveau, soleil. Le terrassement aplanit tout au début du chantier.
    poserRelief(1 - lisse(1.0, 1.2, s));
    matCourbes.opacity = 0.7 - 0.55 * lisse(1.0, 1.4, s);
    matParcelle.opacity = 0.55 - 0.3 * lisse(1.2, 2.6, s);
    const soleilVisible = 1 - lisse(0.55, 1.0, s);
    matCourse.opacity = 0.8 * soleilVisible;
    matAstre.opacity = soleilVisible;
    course.visible = astre.visible = soleilVisible > 0.001;
    geoPlan.setDrawRange(0, Math.round(lisse(0.3, 0.85, s) * (nbPlan / 2)) * 2);
    matPlan.opacity = 0.95 - 0.85 * lisse(1.05, 1.5, s);

    // Concevoir : les axes puis les arêtes se tracent, et s'estompent sous la construction.
    geoAxes.setDrawRange(0, Math.round(lisse(0.12, 0.6, s) * (nbAxes / 2)) * 2);
    matAxes.opacity = 0.7 - 0.55 * lisse(1.6, 2.8, s);
    geoFil.setDrawRange(0, Math.round(lisse(0.4, 1, s) * (nbFil / 2)) * 2);
    matFil.opacity = 0.85 - 0.7 * lisse(1.5, 2.4, s);

    // Construire : chaque niveau monte à son tour (dalle, puis poteaux).
    niveaux.forEach((n, k) => {
      const debut = 1.18 + k * 0.18;
      const t = sortie(lisse(debut, debut + 0.1, s));
      n.dalle.visible = t > 0.001;
      n.dalle.scale.set(1, Math.max(0.001, t), 1);
      n.dalle.position.y = k * HN + (DALLE / 2) * t - (1 - t) * 0.8;
      n.poteaux.forEach((p, j) => {
        const u = sortie(lisse(debut + 0.08 + j * 0.002, debut + 0.17 + j * 0.002, s));
        p.visible = u > 0.001;
        p.scale.y = Math.max(0.001, u * n.hauteur);
        p.position.y = k * HN + DALLE + (u * n.hauteur) / 2;
      });
    });

    // Suivre : vitrages et brise-soleil, les repères suivent la progression.
    const vitre = lisse(2.12, 2.5, s);
    matVitre.opacity = 0.32 * vitre;
    vitrages.forEach((v) => (v.visible = vitre > 0.001));
    // Le plan de relevé monte le long du bâtiment ; les brise-soleil se posent à son passage.
    const releveY = 0.3 + lisse(2.15, 2.85, s) * 14.6;
    const releveVu = lisse(2.1, 2.2, s) * (1 - lisse(2.85, 2.98, s));
    releve.position.y = bordReleve.position.y = releveY;
    releve.visible = bordReleve.visible = releveVu > 0.001;
    matReleve.opacity = 0.16 * releveVu;
    matBordReleve.opacity = 0.9 * releveVu;
    lames.forEach((l) => {
      const u = sortie(borne((releveY - (l.position.y - 1.4)) / 1.4));
      l.visible = u > 0.001;
      l.scale.y = Math.max(0.001, u);
    });

    // La grue se dresse au début du chantier, tourne pendant les travaux, est démontée à la fin.
    const montage = sortie(lisse(1.2, 1.38, s)) * (1 - lisse(3.05, 3.3, s));
    grue.visible = montage > 0.001;
    mat.scale.y = Math.max(0.001, montage);
    tete.position.y = HM * montage;
    tete.visible = montage > 0.97;
    tete.rotation.y = 0.5 + (s - 1.2) * 1.7;
    const chariot = 4 + 5 * (0.5 + 0.5 * Math.sin(s * 4.2));
    const crochet = Math.min(HM - 2, 2.4 + borne((s - 1.18) / 0.72) * 3 * HN) - HM;
    posCable.set([-chariot, 1.4, 0, -chariot, crochet + 0.25, 0]);
    geoCable.attributes.position.needsUpdate = true;
    charge.position.set(-chariot, crochet, 0);
    const suivi = lisse(2.55, 2.9, s) * (1 - lisse(3.25, 3.7, s));
    points.forEach(({ g, halo }, j) => {
      g.visible = suivi > 0.001;
      g.scale.setScalar(Math.max(0.001, suivi));
      const f = o.doux ? 0.5 : 0.45 + 0.35 * Math.cos((s - 3) * 9 + j * 1.4);
      halo.scale.setScalar(1 + f * 2.2);
      (halo.material as MeshBasicMaterial).opacity = 0.35 * (1 - f);
    });

    // Faire vivre : le soir tombe, les fenêtres s'éclairent, les arbres poussent.
    const soir = lisse(3.3, 3.9, s);
    ciel.intensity = 1.5 - 0.4 * soir;
    soleil.intensity = 1.8 - 0.6 * soir;
    if (soir !== derniereLumiere) {
      const fond = (scene.background as Color).copy(nuit).lerp(crepuscule, soir);
      // Sur téléphone, prolonger le ciel derrière les deux zones de texte.
      if (canvas.parentElement) canvas.parentElement.style.backgroundColor = fond.getStyle();
      derniereLumiere = soir;
    }
    matVitre.emissiveIntensity = 1.9 * lisse(3.2, 3.8, s);
    matVitre.opacity = 0.32 * vitre + 0.3 * lisse(3.2, 3.8, s);
    arbres.forEach((a, j) => {
      const u = sortie(lisse(3.15 + j * 0.06, 3.5 + j * 0.06, s));
      a.visible = u > 0.001;
      a.scale.setScalar(Math.max(0.001, u));
    });

    // Caméra : du plan à la perspective.
    const pol = cle(POLAIRE, s) + souris.cy * 0.04;
    const azi = cle(AZIMUT, s) + souris.cx * 0.08;
    const r = cle(RAYON, s) * recul;
    camera.position.set(cible.x + r * Math.sin(pol) * Math.sin(azi), cible.y + r * Math.cos(pol), cible.z + r * Math.sin(pol) * Math.cos(azi));
    // « Haut » de l'image = l'avant au sol : continu de la vue en plan à la perspective.
    camera.up.set(-Math.sin(azi), 0, -Math.cos(azi));
    camera.lookAt(cible);
    if (compilee) renderer.render(scene, camera);
  }

  const mesurer = () => {
    largeur = Math.max(1, canvas.clientWidth);
    hauteur = Math.max(1, canvas.clientHeight);
    renderer.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    // Sur une toile étroite, la caméra recule pour garder le bâtiment entier.
    const g = Math.min(largeur * 0.5, o.gauche?.() ?? 0);
    // Grand écran : la maquette se centre sur la place laissée par le texte.
    // Sur téléphone, le canevas est déjà borné par le titre et l’étape.
    recul = Math.max(1.08, ((g > 0 ? 0.89 : 0.95) * hauteur) / (largeur - g));
    if (g > 0) camera.setViewOffset(largeur, hauteur, -g / 2, -hauteur * 0.02, largeur, hauteur);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    dessiner();
  };

  const deplacement = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || o.doux) return;
    const r = canvas.getBoundingClientRect();
    souris.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    souris.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    demander();
  };
  const quitte = () => {
    souris.x = 0;
    souris.y = 0;
    demander();
  };
  canvas.addEventListener("pointermove", deplacement);
  canvas.addEventListener("pointerleave", quitte);

  const perte = (e: Event) => {
    e.preventDefault();
    o.onPerte();
  };
  canvas.addEventListener("webglcontextlost", perte);

  const taille = new ResizeObserver(() => mesurer());
  taille.observe(canvas);
  const vue = new IntersectionObserver(([x]) => {
    visible = x.isIntersecting;
    if (visible) demander();
    else if (image) {
      cancelAnimationFrame(image);
      image = 0;
    }
  });
  vue.observe(canvas);
  mesurer();
  const prete = preparerScene(renderer, scene, camera).then(() => {
    if (detruit) return;
    compilee = true;
    dessiner();
  });

  return {
    prete,
    suivre(p) {
      // Une pause sur chaque étape, la transformation se fait entre deux.
      const x = borne(p) * (NB - 1);
      const i = Math.min(NB - 2, Math.floor(x));
      sCible = i + (o.doux ? Math.round(x - i) : lisse(0.1, 0.9, x - i));
      if (o.doux) s = sCible;
      demander();
    },
    mesurer,
    detruire() {
      detruit = true;
      cancelAnimationFrame(image);
      taille.disconnect();
      vue.disconnect();
      canvas.removeEventListener("pointermove", deplacement);
      canvas.removeEventListener("pointerleave", quitte);
      canvas.removeEventListener("webglcontextlost", perte);
      jetables.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
