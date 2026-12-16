import * as T from "three";
import { creerScene } from "./scene";
import { depart, type Reglages } from "./visite";

const vues: Record<string, Partial<Reglages>> = {
  architecture: { vue: "ouverte", angle: 0.38, zoom: 1.12 },
  "etude-genie-civil": { construction: 2, angle: -0.54, hauteur: 0.34, zoom: 1.12 },
  "management-projets-construction": { construction: 3, angle: 0.34, hauteur: 0.31, zoom: 0.89 },
  "urbanisme-amenagement-territorial": { angle: -0.48, hauteur: 0.94, zoom: 0.46 },
  "gestion-patrimoine": { zoom: 1.68, angle: 0.14, hauteur: 0.17, heure: 16 },
  "recherche-innovation-developpement": { angle: -0.88, hauteur: 0.29, zoom: 1.17, heure: 15 },
  "solutions-digitales": { vue: "eclatee", hauteur: 0.6, angle: -0.38, zoom: 0.95 },
  "formation-expertise-conseil": { vue: "eclatee", angle: 0.68, hauteur: 0.38, zoom: 0.93 },
};

// Les accessoires partagent la lumière, les ombres et le cycle de vie de la villa.
function accessoires(scene: T.Scene) {
  const quartier = new T.Group(),
    ossature = new T.Group(),
    chantier = new T.Group(),
    facade = new T.Group();
  scene.add(quartier, ossature, chantier, facade);
  const cube = new T.BoxGeometry();
  const blanc = new T.MeshStandardMaterial({ color: 0xf4f6f8 });
  const bleu = new T.MeshStandardMaterial({ color: 0x0f33a5 });
  const sol = new T.MeshStandardMaterial({ color: 0xdde2e9 });
  function bloc(g: T.Group, x: number, y: number, z: number, l: number, h: number, p: number, m = blanc) {
    const piece = new T.Mesh(cube, m);
    piece.scale.set(l, h, p);
    piece.position.set(x, y, z);
    piece.castShadow = piece.receiveShadow = true;
    g.add(piece);
    return piece;
  }
  bloc(quartier, 0, -0.88, 0, 36, 0.3, 30, sol);
  for (const cote of [-1, 1]) {
    bloc(quartier, 14.4 * cote, -0.58, 0, 7.2, 0.3, 30);
    bloc(quartier, 0, -0.58, 11.6 * cote, 18, 0.3, 6.8);
    for (let i = 0; i < 5; i++) {
      const h = 1.6 + ((i + 2 * cote + 3) % 4) * 0.76;
      bloc(quartier, 14.4 * cote, h / 2 - 0.43, i * 5.8 - 11.6, 5, h, 3.9);
      if (i < 4) bloc(quartier, i * 4.45 - 6.7, h / 4 - 0.43, 11.6 * cote, 3.4, h / 2, 4.2);
    }
  }
  for (const y of [3.08, 6.29]) {
    for (const z of [-4.35, 2.37]) bloc(ossature, 0, y, z, 11.6, 0.26, 0.3, bleu);
    for (const x of [-5.64, 0, 5.64]) bloc(ossature, x, y, -0.99, 0.29, 0.26, 6.72, bleu);
  }
  // Mât treillis, contrepoids, chariot et élingue.
  chantier.position.set(-7.36, 0, 1);
  for (const x of [-0.35, 0.35]) for (const z of [-0.35, 0.35]) bloc(chantier, x, 5, z, 0.09, 10, 0.09, bleu);
  for (let i = 0; i < 10; i++) {
    bloc(chantier, 0, i, 0, 0.8, 0.08, 0.8, bleu);
    for (const z of [-0.35, 0.35]) bloc(chantier, 0, i + 0.5, z, 0.08, 1.2, 0.08, bleu).rotation.z = i % 2 ? 0.61 : -0.61;
  }
  bloc(chantier, 4.3, 9.9, 0, 13.6, 0.36, 0.6, bleu);
  bloc(chantier, -1.86, 9.39, 0, 1, 0.7, 0.84, sol);
  bloc(chantier, 0.82, 9.25, 0, 0.88, 1, 0.94);
  bloc(chantier, 8, 8.65, 0, 0.045, 2.5, 0.045, bleu);
  bloc(chantier, 8, 7.4, 0, 0.24, 0.32, 0.24, bleu);
  // Le détail des brise-soleil se détache devant le volume habité.
  for (let i = 0; i < 12; i++) bloc(facade, i * 0.4 - 2.2, 4.8, 5.65, 0.12, 2.86, 0.48, bleu).rotation.y = 0.38;
  for (const y of [3.34, 6.26]) bloc(facade, 0, y, 5.65, 4.8, 0.1, 0.6);
  return (slug: string, variante: number) => {
    quartier.visible = slug === "urbanisme-amenagement-territorial";
    ossature.visible = slug === "etude-genie-civil";
    chantier.visible = slug === "management-projets-construction" && variante !== 2;
    facade.visible = slug === "recherche-innovation-developpement" && variante === 0;
  };
}

export function creerMaquette(canvas: HTMLCanvasElement, contexte: WebGL2RenderingContext) {
  const scene = creerScene(canvas, contexte, accessoires);
  let reglages = depart;
  return {
    choisir(slug: string, variante: number) {
      reglages = { ...depart, ...vues[slug] };
      if (slug === "architecture" && variante) reglages.vue = "villa";
      if (slug === "management-projets-construction") reglages.construction = [2, 4, 7][variante];
      if (slug === "solutions-digitales" && variante) reglages.vue = "plan";
      if (slug === "formation-expertise-conseil" && variante) {
        reglages.zoom = variante === 1 ? 1.08 : 1.45;
        reglages.hauteur = 0.66;
      }
      scene.regler(reglages, slug === "gestion-patrimoine" ? "pierre" : null, slug, variante);
    },
    tourner(pas: number) {
      reglages = { ...reglages, angle: reglages.angle + pas };
      scene.orienter(reglages.angle, reglages.hauteur);
    },
    prete: scene.prete,
    detruire: scene.detruire,
  };
}
