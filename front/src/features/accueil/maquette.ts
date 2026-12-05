/**
 * « Du plan au bâtiment » : une maquette blanche, générique, qui se construit au fil de la démarche.
 * Ce n'est pas un projet de KAÏA : c'est un schéma en volume, à la manière des maquettes d'étude.
 *
 *   s = 0  Étudier      vue du dessus : la parcelle et les courbes de niveau
 *   s = 1  Concevoir    la trame structurelle et les arêtes du volume se tracent
 *   s = 2  Construire   la caméra bascule en perspective, planchers et poteaux montent
 *   s = 3  Suivre       vitrages et brise-soleil se posent, les points de suivi s'allument
 *   s = 4  Faire vivre  les fenêtres s'éclairent, les arbres poussent
 *
 * Module chargé à la demande ; rendu seulement pendant un mouvement, arrêté hors écran.
 */
import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  GridHelper,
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

  scene.add(new HemisphereLight("#ffffff", "#24356e", 1.5));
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

  /* ---------- Le papier : trame fine du plan, sol qui reçoit les ombres ---------- */
  const trame = new GridHelper(80, 80, "#ffffff", "#ffffff");
  const matTrame = trame.material as LineBasicMaterial;
  matTrame.transparent = true;
  matTrame.opacity = 0.05;
  garder(trame.geometry);
  garder(matTrame);
  trame.position.y = -0.02;
  scene.add(trame);

  const sol = new Mesh(garder(new PlaneGeometry(80, 80)), garder(new ShadowMaterial({ opacity: 0.32 })));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);

  /* ---------- Étudier : parcelle et courbes de niveau ---------- */
  const matParcelle = garder(new LineDashedMaterial({ color: "#ffffff", dashSize: 0.6, gapSize: 0.4, transparent: true, opacity: 0.55 }));
  const parcelle = new LineLoop(
    garder(
      new BufferGeometry().setFromPoints([
        new Vector3(-13, 0.02, -9),
        new Vector3(13, 0.02, -9),
        new Vector3(13, 0.02, 9),
        new Vector3(-13, 0.02, 9),
      ]),
    ),
    matParcelle,
  );
  parcelle.computeLineDistances();
  maquette.add(parcelle);

  const matCourbes = garder(new LineBasicMaterial({ color: "#8fa6e8", transparent: true, opacity: 0.6 }));
  for (let k = 0; k < 5; k++) {
    const pts: Vector3[] = [];
    for (let j = 0; j <= 120; j++) {
      const t = (j / 120) * Math.PI * 2;
      const r = 1 + 0.08 * Math.sin(3 * t + k) + 0.05 * Math.cos(5 * t - k * 0.7);
      pts.push(new Vector3(-2 + Math.cos(t) * (5 + 3.4 * k) * r, 0.01, 1 + Math.sin(t) * (3.6 + 2.4 * k) * r));
    }
    maquette.add(new Line(garder(new BufferGeometry().setFromPoints(pts)), matCourbes));
  }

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
  const POLAIRE = [0.02, 0.32, 0.98, 1.06, 1.1];
  const AZIMUT = [-0.15, -0.3, -0.62, -0.1, 0.42];
  const RAYON = [44, 44, 50, 49, 52];

  /* ---------- État et boucle ---------- */
  let s = 0;
  let sCible = 0;
  let etape = 0;
  let largeur = 1;
  let hauteur = 1;
  let recul = 1;
  let visible = false;
  let detruit = false;
  let image = 0;
  let avant = 0;
  let temps = 0;
  const souris = { x: 0, y: 0, cx: 0, cy: 0 };

  const demander = () => {
    if (!image && visible && !detruit) {
      avant = performance.now();
      image = requestAnimationFrame(boucle);
    }
  };

  function boucle(maintenant: number) {
    image = 0;
    const dt = Math.min(0.05, (maintenant - avant) / 1000);
    avant = maintenant;
    temps += dt;
    let bouge = false;

    s += (sCible - s) * amorti(o.doux ? 60 : 3.4, dt);
    if (Math.abs(sCible - s) > 1e-4) bouge = true;
    else s = sCible;
    souris.cx += (souris.x - souris.cx) * amorti(3, dt);
    souris.cy += (souris.y - souris.cy) * amorti(3, dt);
    if (Math.abs(souris.x - souris.cx) + Math.abs(souris.y - souris.cy) > 1e-4) bouge = true;

    const pulse = dessiner();
    if (bouge || pulse) demander();
  }

  /** Met la maquette à l'état s ; renvoie vrai si quelque chose vit encore (pulsation des points). */
  function dessiner() {
    const i = Math.round(s);
    if (i !== etape) {
      etape = i;
      o.onEtape(i);
    }

    // Étudier : le terrain s'efface doucement quand le bâtiment arrive.
    matCourbes.opacity = 0.6 - 0.42 * lisse(1.2, 2.6, s);
    matParcelle.opacity = 0.55 - 0.3 * lisse(1.2, 2.6, s);

    // Concevoir : les axes puis les arêtes se tracent, et s'estompent sous la construction.
    geoAxes.setDrawRange(0, Math.round(lisse(0.12, 0.6, s) * (nbAxes / 2)) * 2);
    matAxes.opacity = 0.7 - 0.55 * lisse(1.6, 2.8, s);
    geoFil.setDrawRange(0, Math.round(lisse(0.4, 1, s) * (nbFil / 2)) * 2);
    matFil.opacity = 0.85 - 0.7 * lisse(1.5, 2.4, s);

    // Construire : chaque niveau monte à son tour (dalle, puis poteaux).
    niveaux.forEach((n, k) => {
      const t = sortie(lisse(1.12 + k * 0.17, 1.38 + k * 0.17, s));
      n.dalle.visible = t > 0.001;
      n.dalle.scale.set(1, Math.max(0.001, t), 1);
      n.dalle.position.y = k * HN + (DALLE / 2) * t - (1 - t) * 0.8;
      n.poteaux.forEach((p, j) => {
        const u = sortie(lisse(1.2 + k * 0.17 + j * 0.008, 1.4 + k * 0.17 + j * 0.008, s));
        p.visible = u > 0.001;
        p.scale.y = Math.max(0.001, u * n.hauteur);
        p.position.y = k * HN + DALLE + (u * n.hauteur) / 2;
      });
    });

    // Suivre : vitrages et brise-soleil, points de suivi qui pulsent.
    const vitre = lisse(2.12, 2.5, s);
    matVitre.opacity = 0.32 * vitre;
    vitrages.forEach((v) => (v.visible = vitre > 0.001));
    lames.forEach((l, j) => {
      const u = sortie(lisse(2.2 + (j / lames.length) * 0.5, 2.3 + (j / lames.length) * 0.5, s));
      l.visible = u > 0.001;
      l.scale.y = Math.max(0.001, u);
    });
    const suivi = lisse(2.55, 2.9, s) * (1 - lisse(3.25, 3.7, s));
    points.forEach(({ g, halo }, j) => {
      g.visible = suivi > 0.001;
      g.scale.setScalar(Math.max(0.001, suivi));
      const f = o.doux ? 0.5 : (temps * 0.7 + j * 0.23) % 1;
      halo.scale.setScalar(1 + f * 2.2);
      (halo.material as MeshBasicMaterial).opacity = 0.35 * (1 - f);
    });

    // Faire vivre : fenêtres éclairées, arbres qui poussent.
    matVitre.emissiveIntensity = 0.85 * lisse(3.2, 3.8, s);
    arbres.forEach((a, j) => {
      const u = sortie(lisse(3.15 + j * 0.06, 3.5 + j * 0.06, s));
      a.visible = u > 0.001;
      a.scale.setScalar(Math.max(0.001, u));
    });

    // Caméra : du plan à la perspective.
    const pol = cle(POLAIRE, s) + souris.cy * 0.04;
    const azi = cle(AZIMUT, s) + souris.cx * 0.08;
    const r = cle(RAYON, s) * recul;
    camera.position.set(
      cible.x + r * Math.sin(pol) * Math.sin(azi),
      cible.y + r * Math.cos(pol),
      cible.z + r * Math.sin(pol) * Math.cos(azi),
    );
    camera.up.set(0, 1, 0);
    if (pol < 0.05) camera.up.set(-Math.sin(azi), 0, -Math.cos(azi));
    camera.lookAt(cible);
    renderer.render(scene, camera);

    // La boucle continue tant que les points de suivi pulsent à l'écran.
    return suivi > 0.001 && !o.doux;
  }

  const mesurer = () => {
    largeur = Math.max(1, canvas.clientWidth);
    hauteur = Math.max(1, canvas.clientHeight);
    renderer.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    // Sur une toile étroite, la caméra recule pour garder le bâtiment entier.
    recul = Math.max(1, 0.95 / camera.aspect);
    const g = Math.min(largeur * 0.5, o.gauche?.() ?? 0);
    // Grand écran : la maquette se centre sur la place laissée par le texte.
    // Téléphone : elle remonte un peu, le texte occupe le bas de l'écran.
    if (g > 0) camera.setViewOffset(largeur, hauteur, -g / 2, -hauteur * 0.02, largeur, hauteur);
    else if (largeur < hauteur) camera.setViewOffset(largeur, hauteur, 0, hauteur * 0.1, largeur, hauteur);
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

  return {
    suivre(p) {
      // Une pause sur chaque étape, la transformation se fait entre deux.
      const x = borne(p) * (NB - 1);
      const i = Math.min(NB - 2, Math.floor(x));
      sCible = i + (o.doux ? Math.round(x - i) : lisse(0.22, 0.78, x - i));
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
