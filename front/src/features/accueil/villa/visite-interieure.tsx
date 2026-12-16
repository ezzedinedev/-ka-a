import { useEffect, useRef, useState } from "react";
import type { visiter } from "./interieur";
import styles from "./visite-interieure.module.css";

const pieces = ["Séjour", "Salle à manger", "Chambre", "Terrasse"];
type Moteur = ReturnType<typeof visiter>;

export function VisiteInterieure({ fermer }: { fermer: () => void }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const transition = useRef<HTMLCanvasElement>(null);
  const origine = useRef<{ x: number; y: number } | null>(null);
  const [moteur, charger] = useState<Moteur | null>(null);
  const [erreur, signaler] = useState(false);
  const [indice, choisir] = useState(0);
  useEffect(() => {
    const el = dialogue.current,
      canvas = toile.current;
    if (!el || !canvas) return;
    const precedent = document.activeElement;
    const racine = document.documentElement,
      ancien = racine.style.overflow;
    racine.style.overflow = "hidden";
    el.showModal();
    let actif = true,
      scene: Moteur | undefined;
    const perte = () => {
      if (actif) signaler(true);
    };
    canvas.addEventListener("webglcontextlost", perte);
    import("./interieur")
      .then(({ visiter }) => {
        if (!actif) return;
        const visite = visiter(canvas);
        scene = visite;
        return visite.prete.then(() => {
          if (actif) charger(visite);
        });
      })
      .catch(perte);
    return () => {
      actif = false;
      el.close();
      racine.style.overflow = ancien;
      canvas.removeEventListener("webglcontextlost", perte);
      scene?.detruire();
      if (precedent instanceof HTMLElement) precedent.focus({ preventScroll: true });
    };
  }, []);
  function aller(i: number) {
    moteur?.placer(i, transition.current);
    choisir(i);
  }
  return (
    <dialog
      aria-label="Visite intérieure de la villa de démonstration"
      ref={dialogue}
      className={styles.visite}
      onCancel={fermer}
      onKeyDown={(e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        const sens: Record<string, [number, number]> = { ArrowRight: [-0.22, 0], ArrowLeft: [0.22, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] };
        if (Object.hasOwn(sens, e.key)) {
          e.preventDefault();
          moteur?.regarder(...sens[e.key]);
        }
      }}
    >
      <div className={styles.grille}>
        <div className={styles.tete}>
          <h2 aria-live="polite">
            <span>0{indice + 1} / 04</span>
            {pieces[indice]}
          </h2>
          <button type="button" className={styles.fermer} onClick={fermer} autoFocus aria-label="Fermer la visite">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 4l12 12M16 4 4 16" />
            </svg>
          </button>
        </div>
        <div className={styles.vue}>
          <canvas
            aria-hidden="true"
            ref={toile}
            onPointerDown={(e) => {
              if (!e.isPrimary) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              origine.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              const p = origine.current;
              if (!p || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              moteur?.regarder((e.clientX - p.x) * 0.005, (e.clientY - p.y) * 0.005);
              origine.current = { x: e.clientX, y: e.clientY };
            }}
            onLostPointerCapture={() => (origine.current = null)}
          />
          <canvas ref={transition} className={styles.transition} aria-hidden="true" />
          {erreur ? (
            <p role="alert">La visite 3D est indisponible. Fermez la visite pour retrouver la maquette.</p>
          ) : (
            !moteur && <p role="status">Ouverture de la villa…</p>
          )}
          <span className={styles.mention}>Image de synthèse</span>
          {moteur && !erreur && (
            <div className={styles.repere}>
              {[-1, 1].map((sens) => (
                <button
                  key={sens}
                  type="button"
                  aria-label={sens < 0 ? "Regarder à gauche" : "Regarder à droite"}
                  onClick={() => moteur.regarder(-sens * 0.42, 0)}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                    style={{ transform: "scaleX(" + sens + ")" }}
                  >
                    <path d="M4 11h14M12 5l6 6-6 6" />
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={styles.commandes}>
          <p>Faites glisser la vue ou utilisez les flèches du clavier pour regarder autour de vous.</p>
          <div role="group" aria-label="Points de vue">
            {pieces.map((piece, i) => (
              <button type="button" key={piece} disabled={!moteur || erreur} aria-pressed={indice === i} onClick={() => aller(i)}>
                {piece}
              </button>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
