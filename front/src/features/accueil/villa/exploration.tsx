import { useEffect, useRef, useState } from "react";
import { DessinOuvrage } from "@/features/expertises/dessin-ouvrage";
import { useSceneDisponible } from "../scene-disponible";
import type { creerMaquette } from "./metiers";
import styles from "../expertises.module.css";

type Maquette = ReturnType<typeof creerMaquette>;

const variantes: Record<string, string[]> = {
  architecture: ["Sans toiture", "Avec toiture"],
  "management-projets-construction": ["Structure", "Enveloppe", "Finitions"],
  "solutions-digitales": ["Volume et plans", "Plan du rez-de-chaussée"],
  "recherche-innovation-developpement": ["Brise-soleil", "Façade vitrée"],
  "formation-expertise-conseil": ["Ensemble", "Rez-de-chaussée", "Étage", "Toit"],
};

export function Exploration({ slug }: { slug: string }) {
  const [choix, selectionner] = useState<Record<string, number>>({});
  const variante = choix[slug] ?? 0;
  const disponible = useSceneDisponible();
  const toile = useRef<HTMLCanvasElement>(null);
  const [scene, changer] = useState<Maquette | null>(null);
  const [echec, signaler] = useState(false);
  const origine = useRef<number | null>(null);
  useEffect(() => {
    const canvas = toile.current;
    if (!disponible || !canvas || echec) return;
    let modele: Maquette | undefined;
    let actif = true;
    function perte() {
      if (actif) signaler(true);
    }
    canvas.addEventListener("webglcontextlost", perte);
    import("./metiers")
      .then(({ creerMaquette }) => {
        if (!actif) return;
        const contexte = canvas.getContext("webgl2", { antialias: true, alpha: true });
        if (!contexte) return perte();
        const pret = creerMaquette(canvas, contexte);
        modele = pret;
        // Le dessin reste affiché jusqu’à ce que les shaders soient compilés.
        return pret.prete.then(() => {
          if (actif) changer(pret);
        });
      })
      .catch(perte);
    return () => {
      actif = false;
      canvas.removeEventListener("webglcontextlost", perte);
      modele?.detruire();
      changer(null);
    };
  }, [disponible, echec]);
  useEffect(() => {
    scene?.choisir(slug, variante);
  }, [scene, slug, variante]);
  const rotation = scene && !(slug === "solutions-digitales" && variante === 1);
  return (
    <>
      <div className={styles.maquette}>
        {(!disponible || echec || !scene) && <DessinOuvrage slug={slug} />}
        {disponible && !echec && (
          <canvas
            ref={toile}
            aria-hidden="true"
            data-rotation={rotation || undefined}
            onPointerDown={(e) => {
              if (rotation) {
                origine.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              if (origine.current !== null && rotation && e.currentTarget.hasPointerCapture(e.pointerId)) {
                scene.tourner((origine.current - e.clientX) * 0.012);
                origine.current = e.clientX;
              }
            }}
            onLostPointerCapture={() => (origine.current = null)}
          />
        )}
        <span>Image de synthèse</span>
        {rotation && (
          <div className={styles.rotation}>
            {[-1, 1].map((sens) => (
              <button
                type="button"
                key={sens}
                aria-label={sens < 0 ? "Tourner à gauche" : "Tourner à droite"}
                onClick={() => scene.tourner((sens * Math.PI) / 6)}
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ transform: "scaleX(" + sens + ")" }}
                >
                  <path d="M18 5l4 4-4 4M22 9C12 4 2 7 2 12s9 7 15 5" />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>
      {scene && variantes[slug] && (
        <div className={styles.variantes} role="group" aria-label="Détails de la maquette">
          {variantes[slug].map((titre, i) => (
            <button type="button" key={titre} aria-pressed={i === variante} onClick={() => selectionner({ ...choix, [slug]: i })}>
              {titre}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
