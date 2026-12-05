/**
 * La salle de Fada : les rendus de l'aérogare sont accrochés comme des tirages sur un hémicycle,
 * dans l'ordre d'une visite. À l'arrêt, la caméra s'approche du tirage regardé ; dès qu'on bouge,
 * elle recule au centre de la salle et l'on voit l'hémicycle entier.
 *
 * Module chargé à la demande (import dynamique) quand la section approche : three.js ne pèse rien
 * sur le premier écran. Le rendu ne tourne que pendant un mouvement (rotation, entrée, glisser,
 * parallaxe) et s'arrête hors écran. Aucun bâtiment n'est modélisé : seuls les rendus fournis sont
 * montrés, la 3D ne fait que les mettre en espace.
 */
import {
  BackSide,
  CylinderGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  type Texture,
} from "three";

export type Tirage = { url: (largeur: number) => string; largeur: number; hauteur: number };

export type OptionsRotonde = {
  tirages: readonly Tirage[];
  /** Mode doux : pas d'entrée, pas de parallaxe, changements immédiats. */
  doux: boolean;
  onActive: (i: number) => void;
  onPret: () => void;
  onPerte: () => void;
  /** Largeur (px) occupée à gauche de la toile par la fiche posée dessus ; 0 si rien n'est posé. */
  gauche?: () => number;
};

export type Rotonde = {
  aller: (i: number) => void;
  /** Vue suivante (+1) ou précédente (-1), comptée depuis la vue visée : les clics rapides s'additionnent. */
  decaler: (d: number) => void;
  /** Lance l'entrée (les tirages montent du sol) ; sans effet en mode doux ou si déjà faite. */
  entrer: () => void;
  detruire: () => void;
};

const PAPIER = "#f4f6f8";
const SOL = "#e8ecf1";
const BLEU = "#0f33a5";
const VERT = "#5aae3e";

const H = 3.4; // hauteur d'un tirage
const MARGE = 0.12; // marge blanche autour de l'image
const ECART = 1.15; // espace entre deux tirages, mesuré sur le pourtour
const FORMAT_MIN = 1.3;
const FORMAT_MAX = 3;
const SOL_Y = -H / 2 - 0.8;

const amorti = (vitesse: number, dt: number) => 1 - Math.exp(-vitesse * dt);
const sortieExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const lisse = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Morceau de cylindre de rayon r, centré sur l'axe -z de son repère local (le centre de la salle
 * est en +z), d'une largeur l mesurée sur le pourtour. Les coordonnées de texture sont retournées
 * pour que l'image se lise à l'endroit depuis l'intérieur.
 */
function segment(r: number, h: number, l: number) {
  const phi = l / r;
  const g = new CylinderGeometry(r, r, h, Math.max(8, Math.ceil(phi * 48)), 1, true, Math.PI - phi / 2, phi);
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k));
  uv.needsUpdate = true;
  return g;
}

/** Ombre portée douce, dessinée une fois sur un petit canevas. */
function textureOmbre() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const g = c.getContext("2d")!;
  const d = g.createRadialGradient(128, 32, 0, 128, 32, 128);
  d.addColorStop(0, "rgba(11, 26, 74, 0.26)");
  d.addColorStop(0.45, "rgba(11, 26, 74, 0.08)");
  d.addColorStop(1, "rgba(11, 26, 74, 0)");
  g.fillStyle = d;
  g.fillRect(0, 0, 256, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function creerRotonde(canvas: HTMLCanvasElement, o: OptionsRotonde): Rotonde {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new Scene();
  scene.background = new Color(PAPIER);

  const camera = new PerspectiveCamera(40, 1, 0.1, 80);

  scene.add(new HemisphereLight("#ffffff", "#d9dee6", 2.2));
  const soleil = new DirectionalLight("#ffffff", 1.4);
  soleil.position.set(-3, 6, 8);
  scene.add(soleil);

  /* ---------- Plan de la salle : largeurs, rayon, angles ---------- */
  const N = o.tirages.length;
  const formats = o.tirages.map((t) => Math.min(FORMAT_MAX, Math.max(FORMAT_MIN, t.largeur / t.hauteur)));
  const largeurs = formats.map((f) => f * H);
  // Rayon de l'hémicycle : assez grand pour voir trois tirages depuis le centre.
  const R = 2.2 * Math.max(...largeurs);
  const angles: number[] = [];
  {
    let s = 0;
    for (const l of largeurs) {
      angles.push((s + l / 2) / R);
      s += l + ECART;
    }
  }

  scene.fog = new Fog(PAPIER, R * 0.8, R * 2.2);

  const salle = new Group();
  scene.add(salle);

  /* ---------- Le sol : un disque clair, un cercle bleu fin et un repère par tirage ---------- */
  const jetables: { dispose: () => void }[] = [];
  const garder = <T extends { dispose: () => void }>(x: T) => (jetables.push(x), x);

  const sol = new Mesh(garder(new CircleGeometry(R * 3, 96)), garder(new MeshBasicMaterial({ color: SOL })));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = SOL_Y;
  scene.add(sol);

  const cercle = new Mesh(
    garder(new RingGeometry(R - 1.02, R - 1, 160)),
    garder(new MeshBasicMaterial({ color: BLEU, transparent: true, opacity: 0.22, depthWrite: false })),
  );
  cercle.rotation.x = -Math.PI / 2;
  cercle.position.y = SOL_Y + 0.004;
  salle.add(cercle);

  const ombre = garder(textureOmbre());
  const chargeur = new TextureLoader();
  const largeurTexture = canvas.clientWidth > 1000 ? 1920 : 1080;
  const anisotropie = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  type Piece = {
    groupe: Group;
    cadre: Mesh;
    image: MeshBasicMaterial;
    ombre: MeshBasicMaterial;
    repere: MeshBasicMaterial;
  };

  const geoRepere = garder(new PlaneGeometry(0.035, 0.7));
  let premiere = false;

  const pieces: Piece[] = o.tirages.map((t, i) => {
    const l = largeurs[i];
    const a = angles[i];

    const groupe = new Group();
    groupe.position.set(R * Math.sin(a), 0, -R * Math.cos(a));
    groupe.rotation.y = -a;
    salle.add(groupe);

    // Tirage cintré : un morceau du cylindre de la salle, vu de l'intérieur, sur un fond blanc.
    const cadre = new Mesh(
      garder(segment(R + 0.06, H + MARGE * 2, l + MARGE * 2)),
      garder(new MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, side: BackSide })),
    );
    cadre.position.z = R;
    cadre.userData.i = i;
    groupe.add(cadre);

    const image = garder(new MeshBasicMaterial({ color: "#dde2e9", side: BackSide }));
    const plan = new Mesh(garder(segment(R, H, l)), image);
    plan.position.z = R;
    plan.userData.i = i;
    groupe.add(plan);

    const matOmbre = garder(new MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false }));
    const tache = new Mesh(garder(new PlaneGeometry(l * 1.1, 1.3)), matOmbre);
    tache.rotation.x = -Math.PI / 2;
    tache.position.set(0, SOL_Y + 0.002, 0.7);
    groupe.add(tache);

    // Repère au sol, sur le cercle, face au tirage.
    const repere = garder(new MeshBasicMaterial({ color: BLEU, transparent: true, opacity: 0.5, depthWrite: false }));
    const trait = new Mesh(geoRepere, repere);
    trait.rotation.x = -Math.PI / 2;
    trait.position.set(0, SOL_Y + 0.006, 1.35);
    groupe.add(trait);

    chargeur.load(t.url(largeurTexture), (tex: Texture) => {
      if (detruit) return tex.dispose();
      garder(tex);
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = anisotropie;
      // Un rendu plus large que le cadre est recadré au centre, comme une photo « couvrante ».
      const vrai = t.largeur / t.hauteur;
      if (vrai > formats[i]) {
        tex.repeat.x = formats[i] / vrai;
        tex.offset.x = (1 - tex.repeat.x) / 2;
      } else if (vrai < formats[i]) {
        tex.repeat.y = vrai / formats[i];
        tex.offset.y = (1 - tex.repeat.y) / 2;
      }
      image.map = tex;
      image.color.set("#ffffff");
      image.needsUpdate = true;
      if (!premiere) {
        premiere = true;
        o.onPret();
      }
      demander();
    });

    return { groupe, cadre, image, ombre: matOmbre, repere };
  });

  /* ---------- État ---------- */
  let detruit = false;
  let visible = false;
  let largeur = 1;
  let hauteur = 1;
  let rot = angles[0];
  let cible = angles[0];
  let distance = R * 1.1;
  const loin = R * 1.1;
  let active = 0;
  let entree = o.doux ? 1 : 0; // 0 → 1 pendant l'entrée, sinon 1
  let entreeLancee = o.doux;
  let pres = 10; // recul de la caméra face au tirage actif
  let libre = 1; // largeur de toile laissée libre par la fiche
  const parallaxe = { x: 0, y: 0, cx: 0, cy: 0 };

  /** Recul de la caméra pour que le tirage actif tienne dans le cadre, en hauteur comme en largeur. */
  const reculPour = (i: number) => {
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const enHauteur = H / ((largeur < hauteur ? 0.42 : 0.5) * t);
    const part = largeur < 640 ? 0.88 : libre < largeur ? (libre / largeur) * 0.86 : 0.78;
    const enLargeur = (largeurs[i] + MARGE * 2) / (part * t * camera.aspect);
    // La caméra reste dans la salle, devant le tirage d'en face.
    return Math.min(Math.max(enHauteur, enLargeur), R * 2 - 1.6);
  };

  const plusProche = (x: number) => {
    let meilleur = 0;
    let ecart = Infinity;
    angles.forEach((a, i) => {
      const e = Math.abs(a - x);
      if (e < ecart) {
        ecart = e;
        meilleur = i;
      }
    });
    return meilleur;
  };

  const angleVers = (i: number) => angles[i];
  const premier = angles[0];
  const dernier = angles[N - 1];
  /** Au-delà des bouts de l'hémicycle, la salle résiste (effet élastique). */
  const borner = (x: number) =>
    x < premier ? premier - (premier - x) * 0.3 : x > dernier ? dernier + (x - dernier) * 0.3 : x;
  /** Recul : 0 face à un tirage, 1 au centre de la salle. */
  const recul = () =>
    o.doux ? 0 : Math.min(1, Math.max(Math.abs(cible - rot) / 0.5, Math.abs(rot - angles[plusProche(rot)]) / 0.22));

  /* ---------- Boucle, seulement quand quelque chose bouge ---------- */
  let image = 0;
  let avant = 0;
  let glisse = false;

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
    let bouge = glisse;

    // Pendant l'entrée, la salle attend que les tirages soient levés avant de tourner.
    const attente = entreeLancee && entree < 0.5;
    if (!glisse && !attente) {
      rot += (cible - rot) * amorti(3.2, dt);
      if (Math.abs(cible - rot) > 1e-4) bouge = true;
      else rot = cible;
    }
    const k = attente ? 1 : recul();
    const voulu = pres + (loin - pres) * k;
    distance += (voulu - distance) * amorti(2.6, dt);
    if (Math.abs(voulu - distance) > 1e-3) bouge = true;

    parallaxe.cx += (parallaxe.x - parallaxe.cx) * amorti(3, dt);
    parallaxe.cy += (parallaxe.y - parallaxe.cy) * amorti(3, dt);
    if (Math.abs(parallaxe.x - parallaxe.cx) + Math.abs(parallaxe.y - parallaxe.cy) > 1e-4) bouge = true;

    if (entreeLancee && entree < 1) {
      entree = Math.min(1, entree + dt / 2.1);
      bouge = true;
    }

    dessiner();
    if (bouge) demander();
  }

  function dessiner() {
    salle.rotation.y = rot;

    const i = plusProche(rot);
    if (i !== active) {
      active = i;
      pres = reculPour(i);
      o.onActive(i);
    }

    pieces.forEach((p, k) => {
      const e = Math.abs(angles[k] - rot);
      // Les tirages montent du sol l'un après l'autre, en partant de celui qu'on regarde.
      const retard = Math.min(0.4, e * 0.18);
      const t = sortieExpo(Math.max(0, (entree - retard) / (1 - retard)));
      p.groupe.position.y = -(1 - t) * (H + 2.6);
      p.ombre.opacity = t;
      // Le tirage regardé est en pleine lumière, les autres s'éteignent.
      p.image.color.setScalar(p.image.map ? 1 - 0.45 * lisse(0.03, 0.6, e) : 0.87);
      p.repere.color.set(k === active ? VERT : BLEU);
      p.repere.opacity = k === active ? 1 : 0.45;
    });

    // Un peu au-dessus des tirages, le regard légèrement plongeant : on voit le sol de la salle.
    camera.position.set(parallaxe.cx * 0.45, 0.9 + parallaxe.cy * 0.2, distance - R);
    camera.lookAt(0, 0.05, -R);
    renderer.render(scene, camera);
  }

  /* ---------- Taille ---------- */
  const mesurer = () => {
    largeur = Math.max(1, canvas.clientWidth);
    hauteur = Math.max(1, canvas.clientHeight);
    renderer.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    camera.fov = largeur < hauteur ? 52 : 40;
    // Grand écran : la fiche occupe la gauche, la scène se centre sur la place qui reste.
    const g = Math.min(largeur * 0.5, o.gauche?.() ?? 0);
    libre = largeur - g;
    if (g > 0) camera.setViewOffset(largeur, hauteur, -g / 2, 0, largeur, hauteur);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    pres = reculPour(active);
    if (entreeLancee && entree >= 1) distance = pres;
    dessiner();
  };

  /* ---------- Glisser, toucher un tirage ---------- */
  const rayon = new Raycaster();
  const point = new Vector2();
  let depart = { x: 0, rot: 0, t: 0 };
  let derniers: { x: number; t: number }[] = [];
  let parcouru = 0;
  let pointeur: number | null = null;

  /** Radians par pixel : le tirage suit le doigt. */
  const parPixel = () => {
    const unites = 2 * distance * Math.tan((camera.fov * Math.PI) / 360);
    return unites / hauteur / R;
  };

  const appui = (e: PointerEvent) => {
    if (pointeur !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
    pointeur = e.pointerId;
    glisse = true;
    parcouru = 0;
    depart = { x: e.clientX, rot, t: e.timeStamp };
    derniers = [{ x: e.clientX, t: e.timeStamp }];
    canvas.setPointerCapture(e.pointerId);
    canvas.dataset.glisse = "";
    demander();
  };

  const deplacement = (e: PointerEvent) => {
    if (e.pointerId !== pointeur) {
      if (e.pointerType === "mouse" && !o.doux) {
        const r = canvas.getBoundingClientRect();
        parallaxe.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
        parallaxe.y = -((e.clientY - r.top) / r.height - 0.5) * 2;
        demander();
      }
      return;
    }
    const dx = e.clientX - depart.x;
    parcouru = Math.max(parcouru, Math.abs(dx));
    rot = borner(depart.rot - dx * parPixel());
    cible = rot;
    derniers.push({ x: e.clientX, t: e.timeStamp });
    if (derniers.length > 5) derniers.shift();
    demander();
  };

  const relache = (e: PointerEvent) => {
    if (e.pointerId !== pointeur) return;
    pointeur = null;
    glisse = false;
    delete canvas.dataset.glisse;

    if (parcouru < 6 && e.type === "pointerup") {
      // Un simple appui : on va au tirage touché.
      const r = canvas.getBoundingClientRect();
      point.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      rayon.setFromCamera(point, camera);
      const touche = rayon.intersectObjects(pieces.map((p) => p.groupe), true).find((x) => x.object.userData.i !== undefined);
      cible = touche ? angleVers(touche.object.userData.i as number) : angleVers(plusProche(rot));
    } else {
      // Élan du geste, puis on se pose sur le tirage le plus proche.
      const a = derniers[0];
      const b = derniers[derniers.length - 1];
      const v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0; // px/ms
      const projete = rot - v * 180 * parPixel();
      cible = angles[plusProche(projete)];
    }
    if (o.doux) rot = cible;
    demander();
  };

  const sortie = () => {
    parallaxe.x = 0;
    parallaxe.y = 0;
    demander();
  };

  canvas.addEventListener("pointerdown", appui);
  canvas.addEventListener("pointermove", deplacement);
  canvas.addEventListener("pointerup", relache);
  canvas.addEventListener("pointercancel", relache);
  canvas.addEventListener("pointerleave", sortie);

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
    aller(i) {
      cible = angleVers(((i % N) + N) % N);
      if (o.doux) rot = cible;
      demander();
    },
    decaler(d) {
      this.aller(plusProche(cible) + d);
    },
    entrer() {
      if (entreeLancee) return;
      entreeLancee = true;
      // Les tirages montent, la salle est vue du centre, puis la caméra tourne et s'approche du premier.
      rot = angles[0] - 0.35;
      distance = loin;
      demander();
    },
    detruire() {
      detruit = true;
      cancelAnimationFrame(image);
      taille.disconnect();
      vue.disconnect();
      canvas.removeEventListener("pointerdown", appui);
      canvas.removeEventListener("pointermove", deplacement);
      canvas.removeEventListener("pointerup", relache);
      canvas.removeEventListener("pointercancel", relache);
      canvas.removeEventListener("pointerleave", sortie);
      canvas.removeEventListener("webglcontextlost", perte);
      jetables.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
