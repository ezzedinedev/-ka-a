import { animate } from "motion/mini";
import * as T from "three";
import { construire } from "./villa";
import { borner } from "./visite";
import { preparerScene } from "../preparer-scene";

// Positions à hauteur du regard dans la villa, point visé et champ vertical en degrés.
const stations = [
  [-0.46, 1.74, 1.96, -3.45, 1.34, 0.13, 65],
  [1.08, 1.91, -1.55, 3.27, 1.28, 0.45, 66],
  [1.46, 5.02, 1.98, 3.66, 4.5, -0.4, 68],
  [3.87, 1.95, 3.99, -2.2, 1.55, 3.24, 64],
];

export function visiter(toile: HTMLCanvasElement) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(65, 1, 0.045, 65);
  const rendu = new T.WebGLRenderer({ canvas: toile, antialias: true });
  const { pieces, reflet, lumiere } = construire(scene);
  reflet.opacity = 0.12;
  lumiere.emissiveIntensity = 1.15;
  scene.background = new T.Color(0xd2e7f5);
  scene.fog = new T.Fog(0xe0e9ee, 10, 39);
  const soleil = new T.DirectionalLight(0xffefd7, 2.65);
  soleil.position.set(-11, 13, 14);
  soleil.castShadow = true;
  Object.assign(soleil.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 46 });
  soleil.shadow.camera.updateProjectionMatrix();
  soleil.shadow.normalBias = 0.009;
  soleil.shadow.bias = -0.00012;
  const taille = matchMedia("(pointer:coarse)").matches ? 1024 : 2048;
  soleil.shadow.mapSize.set(taille, taille);
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = T.PCFShadowMap;
  rendu.shadowMap.autoUpdate = false;
  rendu.shadowMap.needsUpdate = true;
  scene.add(soleil, new T.HemisphereLight(0xfffaf4, 0xe8cda9, 1.48));

  // Détails propres à la vue rapprochée, sans alourdir la scène extérieure.
  const volume = new T.BoxGeometry();
  const bois = new T.MeshStandardMaterial({ color: 0x865234 });
  const metal = new T.MeshStandardMaterial({ color: 0x322f2b });
  const joint = new T.MeshStandardMaterial({ color: 0xd6cbbd });
  const jonc = new T.MeshStandardMaterial({ color: 0xd49555, side: T.DoubleSide });
  function ajouter(geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) {
    const objet = new T.Mesh(geo, m);
    objet.position.set(x, y, z);
    objet.castShadow = objet.receiveShadow = true;
    scene.add(objet);
    return objet;
  }
  // Grain de bois déterministe, appliqué aux seules menuiseries intérieures.
  const pixels = new Uint8Array(256 * 128 * 4);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 256; x++) {
      const i = 4 * (y * 256 + x);
      const f = y + 0.9 * Math.sin((x * Math.PI) / 128) * Math.cos(y * 0.1);
      const teinte = Math.round(222 + 12 * Math.sin(f * 5) + 9 * Math.sin(f * 0.56) + 9 * Math.cos(f * 2));
      pixels[i] = pixels[i + 1] = pixels[i + 2] = teinte;
      pixels[i + 3] = 255;
    }
  const grain = new T.DataTexture(pixels, 256, 128);
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  for (const p of pieces) if (p.matiere === "bois") (p.objets.material as T.MeshStandardMaterial).map = grain;
  bois.map = grain;

  const ceramique = new T.MeshStandardMaterial({ color: 0xf2e7d1, roughness: 0.4 });
  const sauge = new T.MeshStandardMaterial({ color: 0x496446 });
  const feuille = new T.SphereGeometry(1, 10, 8);
  const pot = new T.CylinderGeometry(0.22, 0.16, 0.37, 24);
  function planter(x: number, y: number, z: number, k: number) {
    ajouter(pot, ceramique, x, y + 0.185 * k, z).scale.setScalar(k);
    const tiges = new T.InstancedMesh(feuille, sauge, 19);
    const point = new T.Object3D();
    for (let i = 0; i < 19; i++) {
      const azimut = i * 2.4;
      const longueur = (0.32 + 0.19 * Math.sin(0.8 * i) ** 2) * k;
      const angle = 0.16 + (i % 6) * 0.19;
      const rayon = Math.sin(angle) * longueur;
      point.position.set(x + rayon * Math.sin(azimut), y + 0.35 * k + Math.cos(angle) * longueur, z + rayon * Math.cos(azimut));
      point.rotation.set(angle, azimut, 0, "YXZ");
      point.scale.set(k * 0.068, longueur, k * 0.023);
      point.updateMatrix();
      tiges.setMatrixAt(i, point.matrix);
    }
    tiges.castShadow = tiges.receiveShadow = true;
    scene.add(tiges);
  }
  planter(-5.02, 0.34, -0.85, 1.4);
  planter(5.06, 0.34, -1.46, 1.2);
  planter(4.91, 3.56, 1.52, 1);
  planter(-5.58, 0.31, 3.71, 1.62);
  planter(2.52, 1.12, 0, 0.28);
  const vase = new T.LatheGeometry([new T.Vector2(0.072, 0), new T.Vector2(0.093, 0.12), new T.Vector2(0.038, 0.18), new T.Vector2(0.038, 0.25)], 28);
  ajouter(vase, ceramique, -3.54, 0.73, 0.91);
  ajouter(volume, sauge, -2.91, 0.758, 0.94).scale.set(0.29, 0.055, 0.38);
  ajouter(volume, ceramique, -2.98, 0.8, 0.94).scale.set(0.31, 0.032, 0.38);

  // Coussins, lampes de chevet et pli du couvre-lit.
  for (const sens of [-1, 1]) {
    ajouter(feuille, sauge, -3.21 + 1.02 * sens, 1, -0.52).scale.set(0.29, 0.27, 0.14);
    const x = 3.08 + sens * 1.29;
    ajouter(vase, bois, x, 4.04, -0.83);
    ajouter(new T.CylinderGeometry(0.14, 0.19, 0.25, 20), lumiere, x, 4.38, -0.83);
  }
  ajouter(volume, sauge, 3.08, 4.098, 0.67).scale.set(2.04, 0.031, 0.45);
  const haie = new T.InstancedMesh(feuille, sauge, 56);
  const tige = new T.Object3D();
  for (let i = 0; i < 56; i++) {
    const h = 0.96 + 0.38 * Math.cos(i * 1.4);
    tige.position.set(((i % 28) - 13.5) * 0.66, 1.1, i < 28 ? 8.65 : -8.65);
    tige.scale.set(1.16, h, 0.59);
    tige.updateMatrix();
    haie.setMatrixAt(i, tige.matrix);
  }
  scene.add(haie);
  const abatJour = new T.CylinderGeometry(0.08, 0.27, 0.27, 32, 1, true);
  const globe = new T.SphereGeometry(0.085, 16, 12);
  const fil = new T.CylinderGeometry(0.006, 0.006, 1, 6);
  for (const x of [-3.2, 2.52]) {
    const z = x < 0 ? 0.95 : 0;
    for (let i = -1; i <= 1; i++) {
      const h = 2.44 + Math.abs(i) * 0.15;
      const xc = x + i * 0.54;
      ajouter(fil, metal, xc, (h + 3.2) / 2, z).scale.y = 3.2 - h;
      ajouter(abatJour, jonc, xc, h, z);
      ajouter(globe, lumiere, xc, h - 0.115, z);
    }
    const lampe = new T.PointLight(0xffdca3, 4.5, 5);
    lampe.position.set(x, 2.16, z);
    scene.add(lampe);
  }
  const lampe = new T.PointLight(0xffe5b5, 4, 6);
  lampe.position.set(3.1, 5.7, 0.38);
  scene.add(lampe);
  // Tête de lit à lames de bois, joints des carreaux au sol et mur de clôture au-delà du jardin.
  for (let i = 0; i < 34; i++) ajouter(volume, bois, 1.45 + 0.1 * i, 4.13, -1.21).scale.set(0.079, 1.14, 0.065);
  for (let i = -5; i <= 5; i++) ajouter(volume, joint, i, 0.341, 0.45).scale.set(0.008, 0.002, 3.8);
  for (let i = -1; i <= 2; i++) ajouter(volume, joint, 0, 0.341, i).scale.set(11.1, 0.002, 0.008);
  ajouter(volume, joint, 0, -0.82, 0).scale.set(55, 0.41, 55);
  for (const sens of [-1, 1]) {
    ajouter(volume, joint, 0, 0.51, 8 * sens).scale.set(21, 2.4, 0.24);
    ajouter(volume, joint, 10 * sens, 0.51, 0).scale.set(0.24, 2.4, 16);
  }
  let lacet = 0,
    inclinaison = 0,
    cibleX = 0,
    cibleY = 0,
    image = 0,
    avant = 0,
    salle = 0;
  const doux = matchMedia("(prefers-reduced-motion: reduce)");
  let compilee = false,
    detruite = false;
  function demander() {
    if (compilee && !image && !document.hidden) image = requestAnimationFrame(dessiner);
  }
  function dessiner(t: number) {
    image = 0;
    const dt = Math.min(50, t - avant);
    avant = t;
    const k = doux.matches ? 1 : 1 - Math.exp(-dt / 52);
    lacet += (cibleX - lacet) * k;
    inclinaison += (cibleY - inclinaison) * k;
    camera.rotation.set(inclinaison, lacet, 0, "YXZ");
    rendu.render(scene, camera);
    if (Math.abs(cibleX - lacet) + Math.abs(cibleY - inclinaison) > 0.0004) demander();
  }
  function mesurer() {
    const l = Math.max(1, toile.clientWidth),
      h = Math.max(1, toile.clientHeight);
    rendu.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(1600000 / (l * h))));
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    camera.fov = stations[salle][6] + Math.max(0, 1 - camera.aspect) * 35;
    camera.updateProjectionMatrix();
    demander();
  }
  let fondu: ReturnType<typeof animate> | undefined;
  const terminerFondu = () => fondu?.cancel();
  doux.addEventListener("change", terminerFondu);
  function placer(i: number, transition?: HTMLCanvasElement | null) {
    terminerFondu();
    if (transition && i !== salle && !doux.matches) {
      // Une seule copie de la vue sortante. Le GPU peut ensuite se consacrer à la nouvelle pièce.
      const contexte = transition.getContext("2d");
      if (contexte) {
        transition.width = toile.width;
        transition.height = toile.height;
        rendu.render(scene, camera);
        contexte.drawImage(toile, 0, 0);
        fondu = animate(transition, { opacity: [1, 0] }, { duration: 0.38, ease: "easeInOut" });
      }
    }
    salle = i;
    const [x, y, z, a, b, c] = stations[i];
    camera.position.set(x, y, z);
    lacet = cibleX = Math.atan2(x - a, z - c);
    inclinaison = cibleY = Math.atan2(b - y, Math.hypot(a - x, c - z));
    mesurer();
  }
  function regarder(dx: number, dy: number) {
    cibleX += dx;
    cibleY = borner(cibleY + dy, -1.13, 1.08);
    demander();
  }
  const tailleVue = new ResizeObserver(mesurer);
  tailleVue.observe(toile);
  document.addEventListener("visibilitychange", demander);
  placer(0);
  const prete = preparerScene(rendu, scene, camera).then(() => {
    if (detruite) return;
    compilee = true;
    demander();
  });
  return {
    prete,
    placer,
    regarder,
    detruire() {
      detruite = true;
      doux.removeEventListener("change", terminerFondu);
      fondu?.cancel();
      cancelAnimationFrame(image);
      tailleVue.disconnect();
      document.removeEventListener("visibilitychange", demander);
      const ressources = new Set<T.Material | T.BufferGeometry>();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          ressources.add(o.geometry);
          ressources.add(o.material);
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
      ressources.forEach((r) => r.dispose());
      grain.dispose();
      soleil.shadow.dispose();
      rendu.dispose();
    },
  };
}
