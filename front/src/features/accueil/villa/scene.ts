import * as T from "three";
import { construire } from "./villa";
import { borner, depart, type Reglages, type Matiere } from "./visite";
import { preparerScene } from "../preparer-scene";

export type SceneVilla = ReturnType<typeof creerScene>;

export function creerScene(
  canvas: HTMLCanvasElement,
  contexte: WebGL2RenderingContext,
  fabriquer?: (scene: T.Scene) => (metier: string, variante: number) => void,
) {
  const rendu = new T.WebGLRenderer({ canvas, context: contexte, antialias: true, alpha: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-12, 12, 10, -10, 0.1, 110);
  const { pieces, reflet, eau, lumiere } = construire(scene);
  const decor = fabriquer?.(scene);
  const ciel = new T.HemisphereLight(0xffffff, 0xe0d9ce);
  const soleil = new T.DirectionalLight();
  const interieur = [-3, 3].flatMap((x) =>
    [1.95, 5.1].map((y) => {
      const lampe = new T.PointLight(0xffb05c, 0, 5, 1.4);
      lampe.position.set(x, y, 0.16);
      return lampe;
    }),
  );
  scene.add(soleil, ciel, ...interieur);
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.autoUpdate = false;
  rendu.shadowMap.type = T.PCFShadowMap;
  soleil.castShadow = true;
  Object.assign(soleil.shadow.camera, { left: -14, right: 14, top: 16, bottom: -12, near: 1, far: 75 });
  soleil.shadow.camera.updateProjectionMatrix();
  soleil.shadow.normalBias = 0.035;
  soleil.shadow.bias = -0.00014;
  soleil.shadow.radius = 2;
  const taille = matchMedia("(pointer: coarse)").matches ? 1024 : 2048;
  soleil.shadow.mapSize.set(taille, taille);
  // Une ombre de contact aux bords adoucis sous le socle.
  const tampon = document.createElement("canvas");
  tampon.width = 512;
  tampon.height = 384;
  const ctx = tampon.getContext("2d")!;
  ctx.filter = "blur(17px)";
  ctx.fillRect(54, 46, 404, 292);
  const texture = new T.CanvasTexture(tampon);
  const ombre = new T.Mesh(
    new T.PlaneGeometry(22.8, 17.1),
    new T.MeshBasicMaterial({ map: texture, color: 0x0b1a4a, transparent: true, opacity: 0.32, depthWrite: false }),
  );
  ombre.rotation.x = -Math.PI / 2;
  ombre.position.y = -0.66;
  scene.add(ombre);
  // Les traits du plan sont déduits de la géométrie de chaque niveau.
  const trait = new T.LineBasicMaterial({ color: 0x0a2378 });
  const plans = [0, 1].map((niveau) => {
    const lignes: number[] = [];
    const matrice = new T.Matrix4();
    const sommet = new T.Vector3();
    for (const p of pieces) {
      if (p.niveau !== niveau || p.phase < 2 || p.phase > 5) continue;
      for (let i = 0; i < p.objets.count; i++) {
        p.objets.getMatrixAt(i, matrice);
        for (const [x, z] of [
          [-1, -1],
          [1, -1],
          [1, -1],
          [1, 1],
          [1, 1],
          [-1, 1],
          [-1, 1],
          [-1, -1],
        ]) {
          sommet.set(x / 2, 0, z / 2).applyMatrix4(matrice);
          lignes.push(sommet.x, 7, sommet.z);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(lignes, 3));
    const plan = new T.LineSegments(geo, trait);
    scene.add(plan);
    return plan;
  });
  const guides = new T.Group();
  for (const x of [-5.64, 5.64])
    for (const z of [-4.35, 2.37]) {
      const geo = new T.BufferGeometry().setFromPoints([new T.Vector3(x, 2, z), new T.Vector3(x, 12, z)]);
      guides.add(new T.Line(geo, trait));
    }
  scene.add(guides);
  const doux = matchMedia("(prefers-reduced-motion: reduce)");
  const nuit = new T.Color(0x7496e1),
    jour = new T.Color(0xfff4dc),
    soir = new T.Color(0xffaf6e);
  let cible = { ...depart },
    largeur = 1,
    hauteur = 1,
    image = 0,
    visible = false;
  let angle = depart.angle,
    elevation = depart.hauteur,
    ecart = 0,
    zoom = 1,
    construction = 7,
    heure = depart.heure;
  let hauteurIsolee = 0;
  let niveauIsole: number | null = null;
  let superposerPlans = false;
  let dernier = 0;
  let tenu = false;
  // Décalage léger venu du survol et du défilement, ajouté à l’orientation choisie.
  let regard = { angle: 0, hauteur: 0 };
  let ombres = "";
  let selection: Matiere | null = null;
  // Aucun rendu avant la fin de la compilation : elle se fait hors du fil principal.
  let compilee = false;
  let detruite = false;
  function demander() {
    if (compilee && !document.hidden && visible && !image) image = requestAnimationFrame(dessiner);
  }
  function dessiner(temps: number) {
    image = 0;
    if (!visible || document.hidden) return;
    const duree = Math.min(64, temps - dernier);
    const pas = doux.matches ? 1 : 1 - Math.exp(-duree / 87);
    // Pendant une prise, la caméra suit le geste presque sans retard.
    const vif = doux.matches ? 1 : 1 - Math.exp(-duree / 18);
    dernier = temps;
    let encore = false;
    function vers(val: number, but: number, p = pas) {
      if (Math.abs(val - but) < 0.001 || p === 1) return but;
      encore = true;
      return val + (but - val) * p;
    }
    const plan = cible.vue === "plan",
      eclatee = cible.vue === "eclatee";
    const abri = cible.vue === "ouverte";
    construction = vers(construction, cible.construction);
    ecart = vers(ecart, eclatee ? 1 : 0);
    angle = vers(angle, plan ? 0 : cible.angle + regard.angle, tenu ? vif : pas);
    elevation = vers(elevation, plan ? Math.PI / 2 - 0.0001 : abri ? 1.05 : borner(cible.hauteur + regard.hauteur, 0.12, 1.15), tenu ? vif : pas);
    zoom = vers(zoom, cible.zoom);
    heure = vers(heure, cible.heure);
    plans.forEach((traits, i) => {
      // Un plan suspendu par niveau, tracé à partir des pièces existantes.
      traits.visible = superposerPlans || (plan && i === Number(cible.etage));
      traits.position.y = superposerPlans ? 3.7 + i * (3.22 + ecart * 3.14) - 7 : 0;
    });
    guides.visible = eclatee && ecart > 0.94 && niveauIsole === null;
    for (const { objets, niveau, phase, matiere } of pieces) {
      const t = borner(construction - phase + 1);
      objets.visible =
        t > 0 && (niveauIsole === null || niveauIsole === niveau) && (plan ? niveau === Number(cible.etage) : (!abri && !superposerPlans) || niveau < 2);
      const facteur = t * t * (3 - 2 * t);
      objets.scale.y = Math.max(0.001, facteur);
      objets.position.y = niveau * (3.22 * (1 - facteur) + ecart * 3.14);
      const m = objets.material as T.MeshStandardMaterial;
      if (matiere && m !== reflet && m !== eau) {
        m.emissive.setHex(0x0f33a5);
        m.emissiveIntensity = matiere === selection ? 0.72 : 0;
      }
    }
    const arc = ((heure - 6) / 12) * Math.PI;
    const crepuscule = plan ? 0 : borner((heure - 17.5) / 1.5);
    const bas = plan ? 0 : borner((Math.abs(heure - 12) - 3) / 2.7);
    soleil.position.set(-28 * Math.cos(arc), plan ? 32 : Math.max(3, 30 * Math.sin(arc)), plan ? 0 : 13);
    soleil.color.copy(jour).lerp(soir, bas).lerp(nuit, crepuscule);
    soleil.intensity = plan ? 0.45 : 2.4 - 1.85 * crepuscule;
    ciel.color.setHex(0xf4f8ff).lerp(nuit, crepuscule);
    ciel.intensity = plan ? 2.85 : 1.97 - 1.39 * crepuscule;
    interieur.forEach((l) => {
      l.position.y = l.position.y > 3 ? 5.1 + ecart * 3.14 : 1.95;
      l.intensity = crepuscule * 10;
    });
    eau.emissiveIntensity = selection === "eau" ? 1 : 0.02 + crepuscule * 0.59;
    reflet.emissive.setHex(selection === "verre" ? 0x0f33a5 : 0xffae58);
    reflet.emissiveIntensity = selection === "verre" ? 2 : crepuscule * 1.9;
    lumiere.emissiveIntensity = crepuscule * 3;
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    const v = Math.sin(elevation),
      h = Math.cos(elevation);
    hauteurIsolee = vers(hauteurIsolee, niveauIsole === null ? 0 : [-4.45, 2.2, 7.2][niveauIsole]);
    ombre.visible = niveauIsole === null || niveauIsole === 0;
    const centre = plan ? 3 : 2.55 + ecart * 3.2 + hauteurIsolee;
    camera.position.set(48 * sin * h, centre + 48 * v, 48 * cos * h);
    camera.lookAt(0, centre, 0);
    const ratio = largeur / hauteur;
    const demi = Math.max((plan ? 9.9 : 12) / ratio, plan ? 7.3 : 8.35 + ecart * 2.18 + Math.max(0, v - 0.45) * 3.5) / zoom;
    camera.left = -demi * ratio;
    camera.right = demi * ratio;
    camera.top = demi;
    camera.bottom = -demi;
    camera.updateProjectionMatrix();
    const configuration = [heure, construction, ecart, cible.vue, cible.etage, niveauIsole].join("/");
    if (configuration !== ombres) {
      ombres = configuration;
      rendu.shadowMap.needsUpdate = true;
    }
    rendu.render(scene, camera);
    if (encore) demander();
  }
  function mesurer() {
    largeur = Math.max(1, canvas.clientWidth);
    hauteur = Math.max(1, canvas.clientHeight);
    rendu.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(1800000 / (largeur * hauteur))));
    rendu.setSize(largeur, hauteur, false);
    demander();
  }
  const tailleVue = new ResizeObserver(mesurer);
  tailleVue.observe(canvas);
  const presence = new IntersectionObserver(([entree]) => {
    visible = entree.isIntersecting;
    if (visible) demander();
  });
  presence.observe(canvas);
  document.addEventListener("visibilitychange", demander);
  mesurer();
  const prete = preparerScene(rendu, scene, camera).then(() => {
    if (detruite) return;
    compilee = true;
    demander();
  });
  const rayon = new T.Raycaster();
  return {
    /** Tenue quand la scène peut s’afficher sans attendre ses shaders. */
    prete,
    regler(etat: Reglages, matiere: Matiere | null, metier = "", variante = 0) {
      if (decor) {
        decor(metier, variante);
        superposerPlans = metier === "solutions-digitales" && variante === 0;
        niveauIsole = metier === "formation-expertise-conseil" && variante > 0 ? variante - 1 : null;
        ombres = "";
      }
      cible = etat;
      selection = matiere;
      demander();
    },
    /** Oriente la caméra sans passer par l’état React, pour suivre un glissé. */
    orienter(a: number, h: number) {
      cible = { ...cible, angle: a, hauteur: h };
      demander();
    },
    regarder(a: number, h: number) {
      if (Math.abs(a - regard.angle) < 0.0005 && Math.abs(h - regard.hauteur) < 0.0005) return;
      regard = { angle: a, hauteur: h };
      demander();
    },
    tenir(actif: boolean) {
      tenu = actif;
    },
    pointer(x: number, y: number): Matiere | undefined {
      const rect = canvas.getBoundingClientRect();
      rayon.setFromCamera(new T.Vector2((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height), camera);
      const [impact] = rayon.intersectObjects(
        pieces.filter((p) => p.objets.visible).map((p) => p.objets),
        false,
      );
      return pieces.find((p) => p.objets === impact?.object)?.matiere;
    },
    detruire() {
      detruite = true;
      cancelAnimationFrame(image);
      presence.disconnect();
      tailleVue.disconnect();
      document.removeEventListener("visibilitychange", demander);
      const ressources = new Set<T.Material | T.BufferGeometry>();
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Line) {
          ressources.add(o.geometry);
          ressources.add(o.material);
        }
        if (o instanceof T.InstancedMesh) o.dispose();
      });
      ressources.forEach((r) => r.dispose());
      texture.dispose();
      soleil.shadow.dispose();
      rendu.dispose();
    },
  };
}
