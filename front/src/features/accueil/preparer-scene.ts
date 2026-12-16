import type { Camera, Material, Object3D, Scene, WebGLRenderer } from "three";

/** Rend la main au navigateur entre deux tranches de travail. */
function ceder() {
  const planificateur = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return planificateur?.yield ? planificateur.yield() : new Promise<void>((suite) => setTimeout(suite, 0));
}

type Dessinable = Object3D & { material?: Material | Material[]; isInstancedMesh?: boolean };

/**
 * Compile les shaders d’une scène avant son premier rendu, sans figer la page.
 *
 * La scène est préparée objet par objet, par tranches de quelques millisecondes, en rendant
 * la main au navigateur entre deux tranches. Avec l’extension KHR_parallel_shader_compile,
 * la compilation elle-même se fait hors du fil principal. three.js compile aussi les objets
 * masqués (étages à venir, vues secondaires) : ils n’arrêteront pas la page en apparaissant.
 *
 * La promesse est toujours tenue : en cas d’échec, le premier rendu compilera comme avant.
 */
export async function preparerScene(rendu: WebGLRenderer, scene: Scene, camera: Camera): Promise<void> {
  // La construction de la scène et sa compilation ne partagent pas la même tâche.
  await ceder();
  const objets: Dessinable[] = [];
  const vus = new Set<string>();
  scene.traverse((objet: Dessinable) => {
    if (!objet.material) return;
    // Un même matériau sur une même sorte de géométrie donne le même programme.
    const materiaux = Array.isArray(objet.material) ? objet.material : [objet.material];
    const geometrie = (objet as { geometry?: { attributes?: Record<string, unknown> } }).geometry;
    const cle = `${materiaux.map((m) => m.id).join(",")}|${objet.isInstancedMesh ? 1 : 0}|${Object.keys(geometrie?.attributes ?? {}).join(",")}`;
    if (vus.has(cle)) return;
    vus.add(cle);
    objets.push(objet);
  });
  const attentes: Promise<unknown>[] = [];
  let debut = performance.now();
  for (const objet of objets) {
    try {
      // La scène entière reste la cible : ses lumières et ses ombres fixent le programme.
      attentes.push(rendu.compileAsync(objet, camera, scene).catch(() => undefined));
    } catch {
      // Le premier rendu compilera cet objet.
    }
    if (performance.now() - debut > 8) {
      await ceder();
      debut = performance.now();
    }
  }
  await Promise.all(attentes);
}
