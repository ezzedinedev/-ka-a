/**
 * La salle de Fada : les rendus de l'aérogare sont accrochés en tirages cintrés sur un hémicycle,
 * dans l'ordre d'une visite, au-dessus d'un sol miroir. Le défilement de la page fait avancer la
 * visite : la caméra marque une pause face à chaque tirage, recule au centre de la salle pendant
 * qu'elle tourne vers le suivant, et un tracé bleu se dessine au sol à mesure qu'on avance.
 *
 * Module chargé à la demande (import dynamique) quand la section approche. Le rendu ne tourne que
 * pendant un mouvement et s'arrête hors écran. Aucun bâtiment n'est modélisé : seuls les rendus
 * fournis sont montrés, la 3D ne fait que les mettre en espace.
 */
import {
  BackSide,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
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
import { preparerScene } from "./preparer-scene";

export type Tirage = { url: (largeur: number) => string; largeur: number; hauteur: number; flou?: string };

export type OptionsRotonde = {
  tirages: readonly Tirage[];
  /** Mode doux : pas d'entrée, pas de recul ni de parallaxe, on passe d'un tirage à l'autre sans rotation. */
  doux: boolean;
  onActive: (i: number) => void;
  /** Appui sur un tirage : la page défile jusqu'à lui. */
  onChoisir: (i: number) => void;
  onPret: () => void;
  onPerte: () => void;
  /** Largeur (px) occupée à gauche de la toile par la fiche posée dessus ; 0 si rien n'est posé. */
  gauche?: () => number;
};

export type Rotonde = {
  /** Avancement de la visite, de 0 (premier tirage) à 1 (dernier), lu sur le défilement. */
  suivre: (p: number) => void;
  /** Lance l'entrée (les tirages montent du sol) ; sans effet en mode doux ou si déjà faite. */
  entrer: () => void;
  /** À rappeler quand la mise en page change (la fiche change de taille). */
  mesurer: () => void;
  detruire: () => void;
};

const PAPIER = "#f4f6f8";
const SOL = "#eef1f5";
const BLEU = "#0f33a5";
const VERT = "#5aae3e";

const H = 3.4; // hauteur d'un tirage
const MARGE = 0.12; // marge blanche autour de l'image
const ECART = 1.15; // espace entre deux tirages, mesuré sur le pourtour
const FORMAT_MIN = 1.3;
const FORMAT_MAX = 3;
const SOL_Y = -H / 2 - 0.8;
const SEGMENTS_TRACE = 480;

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

/** Petite texture dessinée une fois sur un canevas. */
function peindre(l: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = l;
  c.height = h;
  dessin(c.getContext("2d")!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function creerRotonde(canvas: HTMLCanvasElement, o: OptionsRotonde): Rotonde {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new Scene();
  scene.background = new Color(PAPIER);
  const camera = new PerspectiveCamera(40, 1, 0.1, 90);

  scene.add(new HemisphereLight("#ffffff", "#d9dee6", 2.2));
  const soleil = new DirectionalLight("#ffffff", 1.4);
  soleil.position.set(-3, 6, 8);
  scene.add(soleil);

  /* ---------- Plan de la salle : largeurs, rayon, angles ---------- */
  const N = o.tirages.length;
  // Sur un écran étroit, un panorama tiendrait en un mince bandeau : le tirage est recadré moins large,
  // donc plus haut, pour que le rendu garde de la présence.
  const etroit = canvas.clientWidth < 640;
  const formatMax = etroit ? 1.6 : FORMAT_MAX;
  const formats = o.tirages.map((t) => Math.min(formatMax, Math.max(FORMAT_MIN, t.largeur / t.hauteur)));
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
  const premier = angles[0];
  const dernier = angles[N - 1];

  scene.fog = new Fog(PAPIER, R * 0.8, R * 2.2);

  const salle = new Group();
  scene.add(salle);

  const jetables: { dispose: () => void }[] = [];
  const garder = <T extends { dispose: () => void }>(x: T) => (jetables.push(x), x);

  /* ---------- Le sol miroir : un disque clair, translucide, sous lequel on voit les reflets ---------- */
  const sol = new Mesh(
    garder(new CircleGeometry(R * 3, 96)),
    garder(new MeshBasicMaterial({ color: SOL, transparent: true, opacity: 0.72, depthWrite: false })),
  );
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = SOL_Y;
  sol.renderOrder = 2;
  scene.add(sol);

  /* ---------- Le tracé de la visite : un arc fin sur toute la salle, et sa part parcourue en bleu ---------- */
  const arc = (r1: number, r2: number, couleur: string, opacite: number) => {
    // Repère miroir (x inversé) : l'angle du tracé croît comme celui des tirages.
    const g = garder(new RingGeometry(r1, r2, SEGMENTS_TRACE, 1, Math.PI / 2 + premier - 0.25, dernier - premier + 0.5));
    const m = new Mesh(g, garder(new MeshBasicMaterial({ color: couleur, transparent: true, opacity: opacite, depthWrite: false, side: DoubleSide })));
    m.rotation.x = -Math.PI / 2;
    m.scale.x = -1;
    m.position.y = SOL_Y + 0.004;
    m.renderOrder = 3;
    salle.add(m);
    return m;
  };
  arc(R - 1.015, R - 0.985, BLEU, 0.18);
  const trace = arc(R - 1.035, R - 0.965, BLEU, 0.9);
  const indexTrace = trace.geometry.index!.count / SEGMENTS_TRACE;

  /* ---------- Les tirages, leurs reflets, leurs ombres ---------- */
  const ombre = garder(
    peindre(256, 64, (g) => {
      const d = g.createRadialGradient(128, 32, 0, 128, 32, 128);
      d.addColorStop(0, "rgba(11, 26, 74, 0.26)");
      d.addColorStop(0.45, "rgba(11, 26, 74, 0.08)");
      d.addColorStop(1, "rgba(11, 26, 74, 0)");
      g.fillStyle = d;
      g.fillRect(0, 0, 256, 64);
    }),
  );
  // Le reflet s'efface en s'éloignant du sol (bas du tirage opaque, milieu transparent).
  const fondu = garder(
    peindre(4, 128, (g) => {
      const d = g.createLinearGradient(0, 128, 0, 0);
      d.addColorStop(0, "#fff");
      d.addColorStop(0.55, "#000");
      g.fillStyle = d;
      g.fillRect(0, 0, 4, 128);
    }),
  );

  const chargeur = new TextureLoader();
  // Un tableau occupe au plus la moitié de la largeur de l’écran : 1200 px suffisent, 828 sur mobile.
  const largeurTexture = canvas.clientWidth > 1000 ? 1200 : 828;
  const anisotropie = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  // Texture blanche d’attente : le programme « avec image » est compilé dès le départ,
  // l’arrivée d’une photo change seulement de texture, sans nouvelle compilation.
  const attente = garder(new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1));
  attente.needsUpdate = true;
  let compilee = false;
  let signalerCompilee = () => {};
  const compilation = new Promise<void>((tenir) => (signalerCompilee = tenir));
  const geoRepere = garder(new PlaneGeometry(0.035, 0.7));
  let premiere = false;
  let detruit = false;

  type Piece = {
    groupe: Group;
    reflet: Group;
    image: MeshBasicMaterial;
    miroir: MeshBasicMaterial;
    ombre: MeshBasicMaterial;
    repere: MeshBasicMaterial;
  };

  const pieces: Piece[] = o.tirages.map((t, i) => {
    const l = largeurs[i];
    const a = angles[i];

    const groupe = new Group();
    groupe.position.set(R * Math.sin(a), 0, -R * Math.cos(a));
    groupe.rotation.y = -a;
    salle.add(groupe);

    const cadre = new Mesh(
      garder(segment(R + 0.06, H + MARGE * 2, l + MARGE * 2)),
      garder(new MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, side: BackSide })),
    );
    cadre.position.z = R;
    cadre.userData.i = i;
    groupe.add(cadre);

    // Un rendu plus large que le cadre est recadré au centre, comme une photo « couvrante ».
    const cadrer = (tex: Texture) => {
      const vrai = t.largeur / t.hauteur;
      if (vrai > formats[i]) {
        tex.repeat.x = formats[i] / vrai;
        tex.offset.x = (1 - tex.repeat.x) / 2;
      } else if (vrai < formats[i]) {
        tex.repeat.y = vrai / formats[i];
        tex.offset.y = (1 - tex.repeat.y) / 2;
      }
    };

    const geoImage = garder(segment(R, H, l));
    const image = garder(new MeshBasicMaterial({ color: "#dde2e9", map: attente, side: BackSide }));
    const plan = new Mesh(geoImage, image);
    plan.position.z = R;
    plan.userData.i = i;
    groupe.add(plan);

    // Reflet : le même tirage retourné sous le sol, vu à travers le sol translucide.
    const reflet = new Group();
    reflet.position.copy(groupe.position);
    reflet.rotation.y = -a;
    salle.add(reflet);
    const miroir = garder(new MeshBasicMaterial({ color: "#dde2e9", map: attente, alphaMap: fondu, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }));
    const copie = new Mesh(geoImage, miroir);
    copie.position.z = R;
    copie.scale.y = -1;
    copie.renderOrder = 1;
    reflet.add(copie);

    const matOmbre = garder(new MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false }));
    const tache = new Mesh(garder(new PlaneGeometry(l * 1.1, 1.3)), matOmbre);
    tache.rotation.x = -Math.PI / 2;
    tache.position.set(0, SOL_Y + 0.002, 0.7);
    tache.renderOrder = 3;
    groupe.add(tache);

    // Repère au sol, sur le tracé, face au tirage.
    const repere = garder(new MeshBasicMaterial({ color: BLEU, transparent: true, opacity: 0.5, depthWrite: false }));
    const trait = new Mesh(geoRepere, repere);
    trait.rotation.x = -Math.PI / 2;
    trait.position.set(0, SOL_Y + 0.006, 1.0);
    trait.renderOrder = 4;
    groupe.add(trait);

    // La salle apparaît dès qu'un tirage a une image, même floue : jamais de salle vide qui attend.
    const montrer = () =>
      void compilation.then(() => {
        if (detruit) return;
        if (!premiere) {
          premiere = true;
          o.onPret();
        }
        demander();
      });

    // Aperçu flou (quelques pixels, déjà dans la page) en attendant le vrai rendu : pas de case grise.
    let arrivee = false;
    if (t.flou)
      chargeur.load(t.flou, (apercu: Texture) => {
        if (detruit || arrivee) return apercu.dispose();
        garder(apercu);
        apercu.colorSpace = SRGBColorSpace;
        cadrer(apercu);
        for (const m of [image, miroir]) {
          m.map = apercu;
          m.color.set("#ffffff");
        }
        montrer();
      });

    chargeur.load(t.url(largeurTexture), (tex: Texture) => {
      if (detruit) return tex.dispose();
      arrivee = true;
      garder(tex);
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = anisotropie;
      cadrer(tex);
      for (const m of [image, miroir]) {
        m.map = tex;
        m.color.set("#ffffff");
      }
      montrer();
    });

    return { groupe, reflet, image, miroir, ombre: matOmbre, repere };
  });

  /* ---------- État ---------- */
  let visible = false;
  let largeur = 1;
  let hauteur = 1;
  let rot = premier;
  let cible = premier;
  const loin = R * 1.1;
  let distance = loin;
  let pres = 10; // recul de la caméra face au tirage actif
  let libre = 1; // largeur de toile laissée libre par la fiche
  let active = 0;
  let entree = o.doux ? 1 : 0; // 0 → 1 pendant l'entrée
  let entreeLancee = o.doux;
  const parallaxe = { x: 0, y: 0, cx: 0, cy: 0 };

  /** Recul de la caméra pour que le tirage actif tienne dans le cadre, en hauteur comme en largeur. */
  const reculPour = (i: number) => {
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const enHauteur = H / ((largeur < 640 ? 0.64 : largeur < hauteur ? 0.42 : 0.5) * t);
    const part = largeur < 640 ? 0.88 : libre < largeur ? (libre / largeur) * 0.86 : 0.78;
    const enLargeur = (largeurs[i] + MARGE * 2) / (part * t * camera.aspect);
    // La caméra reste dans la salle, devant le tirage d'en face.
    return Math.min(Math.max(enHauteur, enLargeur), R * 2 - 1.6);
  };

  const plusProche = (x: number) => {
    let meilleur = 0;
    angles.forEach((a, i) => {
      if (Math.abs(a - x) < Math.abs(angles[meilleur] - x)) meilleur = i;
    });
    return meilleur;
  };

  /** Recul : 0 face à un tirage, 1 au centre de la salle. */
  const recul = () => (o.doux ? 0 : Math.min(1, Math.max(Math.abs(cible - rot) / 0.5, Math.abs(rot - angles[plusProche(rot)]) / 0.22)));

  /* ---------- Boucle, seulement quand quelque chose bouge ---------- */
  let image = 0;
  let avant = 0;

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
    let bouge = false;

    // Pendant l'entrée, la salle attend que les tirages soient levés avant de tourner.
    const attente = entreeLancee && entree < 0.5;
    if (!attente) {
      rot += (cible - rot) * amorti(o.doux ? 60 : 3.6, dt);
      if (Math.abs(cible - rot) > 1e-4) bouge = true;
      else rot = cible;
    }
    const voulu = pres + (loin - pres) * (attente ? 1 : recul());
    distance += (voulu - distance) * amorti(o.doux ? 60 : 2.6, dt);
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

    // Part du tracé parcourue : jusqu'au point de la salle qu'on regarde.
    const fait = Math.min(1, Math.max(0, (rot - premier + 0.25) / (dernier - premier + 0.5)));
    trace.geometry.setDrawRange(0, Math.round(fait * SEGMENTS_TRACE) * indexTrace);

    pieces.forEach((p, k) => {
      const e = Math.abs(angles[k] - rot);
      // Les tirages montent du sol l'un après l'autre, en partant de celui qu'on regarde.
      const retard = Math.min(0.4, e * 0.18);
      const t = sortieExpo(Math.max(0, (entree - retard) / (1 - retard)));
      const leve = -(1 - t) * (H + 2.6);
      p.groupe.position.y = leve;
      p.reflet.position.y = 2 * SOL_Y - leve;
      p.ombre.opacity = t;
      // Le tirage regardé est en pleine lumière, les autres s'éteignent.
      const lumiere = p.image.map ? 1 - 0.45 * lisse(0.03, 0.6, e) : 0.87;
      p.image.color.setScalar(lumiere);
      p.miroir.color.setScalar(lumiere);
      p.miroir.opacity = 0.5 * t * t * t;
      p.repere.color.set(k === active ? VERT : BLEU);
      p.repere.opacity = k === active ? 1 : 0.45;
    });

    // Un peu au-dessus des tirages, le regard légèrement plongeant : on voit le sol de la salle.
    camera.position.set(parallaxe.cx * 0.45, 0.9 + parallaxe.cy * 0.2, distance - R);
    camera.lookAt(0, 0.05, -R);
    if (compilee) renderer.render(scene, camera);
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

  /* ---------- Souris : parallaxe ; appui sur un tirage : on y va ---------- */
  const rayon = new Raycaster();
  const point = new Vector2();
  let appui = { x: 0, y: 0 };

  const deplacement = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || o.doux) return;
    const r = canvas.getBoundingClientRect();
    parallaxe.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    parallaxe.y = -((e.clientY - r.top) / r.height - 0.5) * 2;
    demander();
  };
  const sortie = () => {
    parallaxe.x = 0;
    parallaxe.y = 0;
    demander();
  };
  const enfonce = (e: PointerEvent) => {
    appui = { x: e.clientX, y: e.clientY };
  };
  const clic = (e: MouseEvent) => {
    if (Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 6) return;
    const r = canvas.getBoundingClientRect();
    point.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rayon.setFromCamera(point, camera);
    const touche = rayon
      .intersectObjects(
        pieces.map((p) => p.groupe),
        true,
      )
      .find((x) => x.object.userData.i !== undefined);
    if (touche) o.onChoisir(touche.object.userData.i as number);
  };

  canvas.addEventListener("pointermove", deplacement);
  canvas.addEventListener("pointerleave", sortie);
  canvas.addEventListener("pointerdown", enfonce);
  canvas.addEventListener("click", clic);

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
  void preparerScene(renderer, scene, camera).then(() => {
    if (detruit) return;
    compilee = true;
    signalerCompilee();
    dessiner();
  });

  return {
    suivre(p) {
      // Chaque tirage tient la scène une moitié de chapitre ; la rotation se fait dans l'autre moitié.
      const x = Math.min(1, Math.max(0, p)) * (N - 1);
      const i = Math.min(N - 2, Math.floor(x));
      const t = o.doux ? Math.round(x - i) : lisse(0.25, 0.75, x - i);
      cible = angles[i] + (angles[i + 1] - angles[i]) * t;
      if (o.doux) rot = cible;
      demander();
    },
    entrer() {
      if (entreeLancee) return;
      entreeLancee = true;
      // Les tirages montent, la salle est vue du centre, puis la caméra tourne et s'approche.
      rot = cible - 0.35;
      distance = loin;
      demander();
    },
    mesurer,
    detruire() {
      detruit = true;
      cancelAnimationFrame(image);
      taille.disconnect();
      vue.disconnect();
      canvas.removeEventListener("pointermove", deplacement);
      canvas.removeEventListener("pointerleave", sortie);
      canvas.removeEventListener("pointerdown", enfonce);
      canvas.removeEventListener("click", clic);
      canvas.removeEventListener("webglcontextlost", perte);
      jetables.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
