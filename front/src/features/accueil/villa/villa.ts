import * as T from "three";
import type { Matiere } from "./visite";

export type Niveau = 0 | 1 | 2;
type Piece = { niveau: Niveau; phase: number; objets: T.InstancedMesh; matiere?: Matiere };

// Les pièces identiques partagent leur géométrie, leur matériau et un seul appel de dessin.
export function construire(scene: T.Scene) {
  let graine = 352;
  const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const boite = new T.BoxGeometry(),
    boule = new T.IcosahedronGeometry(0.5, 1),
    cylindre = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const lots = new Map<string, { niveau: Niveau; phase: number; forme: T.BufferGeometry; surface: T.MeshStandardMaterial; matrices: T.Matrix4[] }>();
  const materiaux = new Map<T.MeshStandardMaterial, Matiere>();
  function surface(color: number, matiere?: Matiere, param: T.MeshStandardMaterialParameters = {}) {
    const m = new T.MeshStandardMaterial({ color, roughness: 0.85, ...param });
    if (matiere) materiaux.set(m, matiere);
    return m;
  }
  const blanc = surface(0xfffaf0, "beton"),
    dalle = surface(0xe4ddcf, "beton"),
    pierre = surface(0xb7a38b, "pierre"),
    joint = surface(0x8e806f, "pierre"),
    chene = surface(0xa66235, "bois"),
    cedre = surface(0xcd8f55, "bois"),
    acier = surface(0x273239),
    sol = surface(0xf2eee4),
    sable = surface(0xddd2bf),
    tissu = surface(0xfcf5df),
    cuir = surface(0x967055),
    terre = surface(0x76654f),
    feuille = surface(0x587243),
    feuilleClaire = surface(0x839754),
    reflet = surface(0xaccdcc, "verre", { transparent: true, opacity: 0.32, depthWrite: false, roughness: 0.14, metalness: 0.17 }),
    eau = surface(0x52abb3, "eau", { roughness: 0.2, emissive: 0x50bfda }),
    ride = surface(0x95d5d2, "eau"),
    lumiere = surface(0xffefd4, undefined, { emissive: 0xffb259 });
  const repere = new T.Object3D();
  let niveau: Niveau = 0;
  let phase = 0;
  function poser(
    m: T.MeshStandardMaterial,
    x: number,
    y: number,
    z: number,
    l: number,
    h: number,
    p: number,
    ry = 0,
    forme: T.BufferGeometry = boite,
    rz = 0,
    rx = 0,
  ) {
    const cle = [niveau, phase, forme.id, m.id].join("-");
    if (!lots.has(cle)) lots.set(cle, { niveau, phase, forme, surface: m, matrices: [] });
    repere.position.set(x, y + h / 2, z);
    repere.rotation.set(rx, ry, rz, "YXZ");
    repere.scale.set(l, h, p);
    repere.updateMatrix();
    lots.get(cle)!.matrices.push(repere.matrix.clone());
  }
  // Socle, bassin et pas japonais. L'avant de la maison donne sur +Z.
  poser(sol, 0, -0.6, 0, 18, 0.5, 13);
  poser(dalle, 0, -0.1, 0, 17.88, 0.1, 12.88);
  poser(feuilleClaire, -7.2, 0, 0, 3.3, 0.035, 12.8);
  poser(feuilleClaire, 7.1, 0, -1, 3.45, 0.035, 10.8);
  poser(feuilleClaire, 0, 0, -5.5, 11.2, 0.035, 1.75);
  for (let i = 0; i < 7; i++) poser(sol, 6.45, 0.04, 5.9 - i * 0.92, 1.75, 0.075, 0.74);
  phase = 1;
  poser(blanc, 0, 0, -0.95, 12, 0.34, 7.7);
  poser(dalle, -0.3, 0, 3.4, 13.4, 0.22, 1.8);
  for (let i = 0; i < 15; i++) poser(sol, -6.54 + i * 0.89, 0.22, 3.58, 0.88, 0.085, 1.36);
  for (let i = 0; i < 3; i++) poser(blanc, 4.15, 0, 4.5 + i * 0.42, 3.4, 0.27 - i * 0.088, 0.42);
  poser(blanc, -2.3, 0, 5.15, 9.7, 0.2, 2.36);
  poser(eau, -2.3, 0.2, 5.15, 9.28, 0.015, 1.99);
  for (let i = 0; i < 100; i++) poser(ride, -6.76 + hasard() * 8.88, 0.216, 4.22 + hasard() * 1.8, 0.04 + hasard() * 0.25, 0.003, 0.013, hasard() * 0.25);

  // Baies avec montants, linteau et rail bas, orientables sur les quatre façades.
  function baie(x: number, z: number, long: number, cases: number, y: number, cote = false) {
    const ax = cote ? 0 : 1,
      az = cote ? 1 : 0;
    const barre = (m: T.MeshStandardMaterial, d: number, b: number, l: number, h: number, p: number) =>
      poser(m, x + d * ax, y + b, z + d * az, cote ? p : l, h, cote ? l : p);
    barre(reflet, 0, 0, long, 2.96, 0.032);
    for (let i = 0; i <= cases; i++) barre(acier, long * (i / cases - 0.5), 0, 0.058, 2.96, 0.083);
    for (const b of [0.02, 2.84]) barre(acier, 0, b, long, 0.08, 0.09);
  }
  function fauteuil(x: number, y: number, z: number, long: number) {
    poser(cuir, x, y, z, long, 0.17, 0.86);
    poser(tissu, x, y + 0.17, z - 0.37, long, 0.62, 0.16);
    for (let i = 0; i < 3; i++) poser(tissu, x + ((i - 1) * long) / 3, y + 0.17, z, long / 3 - 0.025, 0.26, 0.74);
    for (const s of [-1, 1]) poser(tissu, x + s * (long / 2 - 0.08), y + 0.17, z, 0.16, 0.4, 0.88);
  }
  function table(x: number, y: number, z: number, long: number, h: number) {
    poser(chene, x, y + h - 0.07, z, long, 0.07, 0.84);
    for (const s of [-1, 1]) poser(acier, x + s * long * 0.4, y, z, 0.075, h - 0.07, 0.62);
  }
  function murPierre(x: number, y: number, z: number, largeur: number, h: number) {
    poser(joint, x, y, z, largeur, h, 0.32);
    for (let i = 0; i < 12; i++) {
      const cote = i % 2 === 0 ? 0.32 : 0.66;
      for (const [a, b] of [
        [0, cote],
        [cote, 1],
      ])
        poser(
          i % 3 === 0 && a === 0 ? dalle : pierre,
          x + largeur * ((a + b) / 2 - 0.5),
          y + (i * h) / 12,
          z + 0.162,
          largeur * (b - a) - 0.016,
          h / 12 - 0.014,
          0.03,
        );
    }
  }
  function niveauVilla(k: 0 | 1) {
    niveau = k;
    const y = 0.34 + k * 3.22;
    phase = 2;
    // La dalle laisse une trémie au-dessus de l’escalier.
    if (k) {
      poser(blanc, 0, y - 0.34, 0.65, 12.4, 0.34, 6);
      poser(blanc, 0, y - 0.34, -4.31, 12.4, 0.34, 1.32);
      poser(blanc, -5.61, y - 0.34, -3, 1.18, 0.34, 1.3);
      poser(blanc, 2.9, y - 0.34, -3, 6.6, 0.34, 1.3);
    }
    for (const x of [-5.64, 0, 5.64]) for (const z of [-4.35, 2.37]) poser(blanc, x, y, z, 0.26, 2.91, 0.26);
    phase = 3;
    poser(blanc, -2.26, y, -4.36, 7, 2.91, 0.24);
    poser(blanc, 5.64, y, -3.23, 0.24, 2.91, 2.3);
    poser(blanc, -5.64, y, -2.97, 0.24, 2.91, 2.85);
    poser(blanc, 0, y, -1.56, 0.19, 2.91, 3.78);
    poser(blanc, -3.49, y, -1.52, 4.37, 2.91, 0.17);
    poser(cedre, -3.49, y, -1.42, 4.37, 2.78, 0.05);
    poser(blanc, 3.38, y, -2.08, 4.54, 2.91, 0.17);
    if (k === 0) {
      murPierre(2.41, y, 2.46, 2.88, 2.91);
      poser(chene, 4.49, y, 2.42, 1.36, 2.91, 0.14);
      poser(acier, 4.87, y + 0.67, 2.52, 0.045, 1.58, 0.05);
      for (let i = 0; i < 16; i++) poser(cedre, -0.56 - i * 0.285, y + i * 0.2, -3, 0.302, 0.19, 1.22);
    } else {
      murPierre(-4.74, y, 2.46, 1.98, 2.91);
      poser(blanc, 0, y, 1.82, 0.19, 2.91, 1.12);
    }
    phase = 4;
    baie(3.42, -4.35, 4.46, 4, y);
    baie(-5.64, 0.42, 3.94, 3, y, true);
    baie(5.64, 0.19, 4.46, 3, y, true);
    if (k === 0) {
      baie(-2.31, 2.4, 6.64, 5, y);
      baie(5.4, 2.4, 0.46, 1, y);
    } else {
      baie(-1.88, 2.4, 3.8, 3, y);
      baie(2.85, 2.4, 5.65, 4, y);
      for (let i = 0; i < 16; i++) poser(i % 4 === 1 ? cedre : chene, 1.14 + 0.226 * i, y, 3.22, 0.093, 2.91, 0.46, -0.29);
      poser(reflet, -2.33, y, 3.5, 6.64, 1, 0.035);
      poser(acier, -2.33, y + 1, 3.5, 6.64, 0.042, 0.05);
      for (let i = 0; i <= 4; i++) poser(acier, -5.64 + i * 1.65, y, 3.5, 0.04, 1, 0.05);
    }
    if (!k) for (let i = 0; i < 10; i++) poser(chene, 6, y, -2.12 + i * 0.22, 0.34, 2.91, 0.094, 0.28);
    phase = 5;
    // Mobilier visible depuis le plan et la vue sans toit.
    if (k === 0) {
      fauteuil(-3.21, y, -0.36, 3.2);
      poser(sable, -3.21, y, 0.79, 3.88, 0.022, 2.18);
      table(-3.21, y, 0.9, 1.44, 0.39);
      table(2.52, y, 0, 2.24, 0.78);
      for (let i = 0; i < 3; i++)
        for (const s of [-1, 1]) {
          poser(cuir, 1.78 + i * 0.74, y, s * 0.76, 0.48, 0.43, 0.46);
          poser(chene, 1.78 + i * 0.74, y, s * 0.98, 0.48, 0.82, 0.062);
        }
      poser(chene, 3.56, y, -3.89, 3.9, 0.92, 0.64);
      poser(blanc, 3.56, y + 0.92, -3.89, 3.92, 0.05, 0.66);
      phase = 7;
      for (let i = 0; i < 2; i++) {
        const x = -4.12 + i * 1.25;
        poser(chene, x, 0.31, 3.54, 0.94, 0.11, 1.16);
        poser(tissu, x, 0.42, 3.54, 0.92, 0.12, 1.14);
        poser(tissu, x, 0.54, 3.16, 0.86, 0.12, 0.28);
      }
      phase = 5;
    } else {
      for (const x of [-3.52, 3.08]) {
        poser(cuir, x, y, 0, 2.06, 0.28, 2.27);
        poser(tissu, x, y + 0.28, 0, 2, 0.19, 2.19);
        poser(sable, x, y + 0.47, 0.41, 2, 0.05, 1.37);
        for (const s of [-1, 1]) {
          poser(blanc, x + 1.29 * s, y, -0.83, 0.42, 0.48, 0.48);
          poser(tissu, x + 0.49 * s, y + 0.47, -0.77, 0.84, 0.14, 0.45);
        }
      }
    }
    for (const x of [-3, 3]) {
      poser(lumiere, x, y + 1.44, x < 0 ? -1.375 : -1.98, 2.55, 0.06, 0.08);
      poser(lumiere, x, y + 2.81, 2.21, 4.72, 0.06, 0.075);
    }
  }
  niveauVilla(0);
  niveauVilla(1);
  niveau = 2;
  poser(blanc, -0.82, 6.47, -0.46, 11.26, 0.32, 8.54);
  poser(sable, -0.82, 6.79, -0.46, 10.9, 0.08, 8.18);
  for (const z of [-4.64, 3.72]) poser(blanc, -0.82, 6.79, z, 11.26, 0.18, 0.18);
  for (const x of [-6.36, 4.72]) poser(blanc, x, 6.79, -0.46, 0.18, 0.18, 8.24);
  for (let i = 0; i < 19; i++) poser(chene, 5.53, 6.5, -4.54 + i * 0.45, 1.47, 0.21, 0.124);
  poser(blanc, 6.26, 6.41, -0.48, 0.17, 0.38, 8.5);
  niveau = 1;
  poser(blanc, 6.26, 3.56, 3.53, 0.17, 2.91, 0.42);
  poser(blanc, 6.26, 3.56, -4.5, 0.17, 2.91, 0.42);

  niveau = 0;
  phase = 6;
  // Arbres ramifiés aux houppiers irréguliers et massifs de bordure.
  function arbre(x: number, z: number, h: number) {
    poser(terre, x, 0, z, 0.24, h * 0.74, 0.24, 0, cylindre);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = h * (0.11 + hasard() * 0.14),
        b = h * (0.53 + hasard() * 0.32);
      poser(terre, x + (Math.cos(a) * d) / 2, b - h * 0.22, z + (Math.sin(a) * d) / 2, 0.085, h * 0.29, 0.085, -a, cylindre, -0.7);
      for (let j = 0; j < 6; j++) {
        const r = h * (0.11 + hasard() * 0.19);
        poser(
          j % 4 === 0 ? feuilleClaire : feuille,
          x + Math.cos(a) * d + (hasard() - 0.5) * r,
          b - r * 0.45 + (hasard() - 0.5) * r,
          z + Math.sin(a) * d + (hasard() - 0.5) * r,
          r,
          r * 0.89,
          r,
          a,
          boule,
        );
      }
    }
  }
  arbre(-7.32, -2.6, 5.9);
  arbre(-7.64, 2.7, 3.5);
  arbre(7.23, -3.76, 5.27);
  for (let i = 0; i < 92; i++) {
    const r = 0.41 + hasard() * 0.74;
    poser(
      i % 5 === 0 ? feuilleClaire : feuille,
      i < 42 ? 8.13 + hasard() * 0.34 : -8.33 + hasard() * 0.44,
      0,
      -5.68 + hasard() * 9.51,
      r,
      r * 0.85,
      r,
      hasard(),
      boule,
    );
  }
  const pieces: Piece[] = [];
  for (const { niveau, phase, forme, surface, matrices } of lots.values()) {
    const objets = new T.InstancedMesh(forme, surface, matrices.length);
    matrices.forEach((mat, i) => objets.setMatrixAt(i, mat));
    objets.castShadow = !surface.transparent;
    objets.receiveShadow = true;
    scene.add(objets);
    pieces.push({ niveau, phase, objets, matiere: materiaux.get(surface) });
  }
  return { pieces, reflet, eau, lumiere };
}
