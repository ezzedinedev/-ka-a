"use client";

import Image from "next/image";
import villaDemonstration from "../../../../public/images/accueil/villa-demonstration.webp";
import { VisiteInterieure } from "./visite-interieure";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Bouton, Cadran, Icone } from "./commandes";
import type { SceneVilla } from "./scene";
import { borner, depart, etapes, matieres, vues, type Matiere, type Reglages, type Vue } from "./visite";
import styles from "./visite.module.css";

export function Atelier() {
  const bloc = useRef<HTMLElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const moteur = useRef<SceneVilla | null>(null);
  const prise = useRef<{
    x: number;
    y: number;
    angle: number;
    hauteur: number;
    id: number;
    bouge: boolean;
    vise: { angle: number; hauteur: number };
    trace: { t: number; angle: number }[];
  } | null>(null);
  const manuel = useRef(false);
  // La villa réagit sans clic : elle suit la souris et tourne doucement au défilement.
  const regard = useRef({ survol: 0, inclinaison: 0, defile: 0 });
  const [etat, regler] = useState(depart);
  const [dedans, entrer] = useState(false);
  const [pret, disponible] = useState(false);
  const [immersion, agrandir] = useState(false);
  const [lecture, lire] = useState(false);
  const reprise = useRef(0);
  const [matiere, decrire] = useState<Matiere | null>(null);
  const details = useRef<HTMLDivElement>(null);
  const [guide, ouvrir] = useState(false);
  const { vue, heure, construction, zoom } = etat;
  const plan = vue === "plan";
  const etape = etapes[Math.round(construction)];
  const nuit = pret && !plan && heure >= 18.25;

  useEffect(() => {
    const canvas = toile.current,
      section = bloc.current;
    if (!canvas || !section) return;
    let annule = false,
      image = 0;
    const doux = matchMedia("(prefers-reduced-motion: reduce)");
    function avancer() {
      image = 0;
      if (!section || manuel.current) return;
      const y = section.getBoundingClientRect().top;
      const progression = doux.matches ? 7 : 7 * borner((0.64 - y / innerHeight) / 0.57);
      regler((e) => (e.construction === progression ? e : { ...e, construction: progression }));
      if (progression === 7) manuel.current = true;
    }
    let orbite = 0;
    function orienter() {
      orbite = 0;
      if (!section) return;
      const r = section.getBoundingClientRect();
      regard.current.defile = doux.matches ? 0 : (borner((innerHeight - r.top) / (innerHeight + r.height)) - 0.5) * 1.1;
      appliquer();
    }
    function suivre() {
      if (!orbite) orbite = requestAnimationFrame(orienter);
      if (!image && !manuel.current) image = requestAnimationFrame(avancer);
    }
    function repli() {
      annule = true;
      disponible(false);
      lire(false);
      agrandir(false);
      moteur.current?.detruire();
      moteur.current = null;
    }
    const proche = new IntersectionObserver(
      async ([entree]) => {
        if (!entree.isIntersecting || annule) return;
        proche.disconnect();
        try {
          const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
          if (!gl) return;
          const { creerScene } = await import("./scene");
          if (annule) return;
          moteur.current = creerScene(canvas, gl);
          // L’image de repli reste affichée pendant la compilation des shaders.
          await moteur.current.prete;
          if (annule) return;
          avancer();
          orienter();
          disponible(true);
          addEventListener("scroll", suivre, { passive: true });
          doux.addEventListener("change", suivre);
        } catch {
          repli();
        }
      },
      { rootMargin: matchMedia("(pointer: coarse)").matches ? "160px" : "500px" },
    );
    proche.observe(section);
    canvas.addEventListener("webglcontextlost", repli);
    return () => {
      annule = true;
      proche.disconnect();
      cancelAnimationFrame(image);
      cancelAnimationFrame(orbite);
      removeEventListener("scroll", suivre);
      doux.removeEventListener("change", suivre);
      canvas.removeEventListener("webglcontextlost", repli);
      moteur.current?.detruire();
      moteur.current = null;
    };
  }, []);

  useEffect(() => moteur.current?.regler(etat, guide ? (matiere ?? "bois") : null), [etat, guide, matiere, pret]);

  useEffect(() => {
    if (!lecture) return;
    const doux = matchMedia("(prefers-reduced-motion: reduce)");
    const debut = performance.now() - reprise.current * 950;
    let image = 0;
    function construire(t: number) {
      const n = borner((t - debut) / 950, 0, 7);
      regler((e) => ({ ...e, construction: doux.matches ? Math.floor(n) : n }));
      if (n < 7) image = requestAnimationFrame(construire);
      else lire(false);
    }
    image = requestAnimationFrame(construire);
    return () => cancelAnimationFrame(image);
  }, [lecture]);

  useEffect(() => {
    const section = bloc.current;
    if (!immersion || !section) return;
    const ancien = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const autres: HTMLElement[] = [];
    for (let parent: HTMLElement | null = section; parent && parent !== document.body; parent = parent.parentElement) {
      for (const voisin of parent.parentElement!.children) {
        if (voisin !== parent && voisin instanceof HTMLElement && !voisin.inert) {
          voisin.setAttribute("inert", "");
          autres.push(voisin);
        }
      }
    }
    const quitter = (e: KeyboardEvent) => {
      if (e.key === "Escape") agrandir(false);
    };
    addEventListener("keydown", quitter);
    return () => {
      document.body.style.overflow = ancien;
      section.style.minHeight = "";
      autres.forEach((el) => el.removeAttribute("inert"));
      removeEventListener("keydown", quitter);
    };
  }, [immersion]);

  function changer(p: Partial<Reglages>) {
    manuel.current = true;
    lire(false);
    regler((e) => ({ ...e, ...p }));
  }
  function voir(v: Vue) {
    ouvrir(false);
    decrire(null);
    changer({ vue: v, etage: false, zoom: 1, construction: 7 });
  }
  function appliquer() {
    const { survol, inclinaison, defile } = regard.current;
    moteur.current?.regarder(survol + defile, inclinaison);
  }
  function survoler(e: PointerEvent<HTMLCanvasElement>) {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    regard.current.survol = -((e.clientX - r.left) / r.width - 0.5) * 0.8;
    regard.current.inclinaison = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
    appliquer();
  }
  function quitter(e: PointerEvent<HTMLCanvasElement>) {
    if (e.pointerType !== "mouse") return;
    regard.current.survol = 0;
    regard.current.inclinaison = 0;
    appliquer();
  }
  function saisir(e: PointerEvent<HTMLCanvasElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { angle, hauteur } = etat;
    prise.current = { x: e.clientX, y: e.clientY, angle, hauteur, id: e.pointerId, bouge: false, vise: { angle, hauteur }, trace: [] };
  }
  function tourner(e: PointerEvent<HTMLCanvasElement>) {
    const p = prise.current;
    if (!p) return survoler(e);
    if (e.pointerId !== p.id) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (Math.hypot(dx, dy) < 5 && !p.bouge) return;
    if (!p.bouge) {
      p.bouge = true;
      manuel.current = true;
      lire(false);
      moteur.current?.tenir(true);
    }
    if (plan) return;
    // Même vitesse de rotation quelle que soit la largeur : environ 70° pour 250 px.
    const sensibilite = 4.6 / Math.max(640, e.currentTarget.clientWidth);
    p.vise = { angle: p.angle - dx * sensibilite, hauteur: borner(p.hauteur + dy * 0.0028, 0.12, 1.15) };
    p.trace = [...p.trace.slice(-4), { t: e.timeStamp, angle: p.vise.angle }];
    moteur.current?.orienter(p.vise.angle, p.vise.hauteur);
  }
  function terminer(e: PointerEvent<HTMLCanvasElement>, lacher: boolean) {
    const p = prise.current;
    if (!p || p.id !== e.pointerId) return;
    prise.current = null;
    moteur.current?.tenir(false);
    if (!p.bouge) {
      if (!lacher) return;
      const m = moteur.current?.pointer(e.clientX, e.clientY);
      decrire(m ?? null);
      ouvrir(!!m);
      return;
    }
    if (plan) return;
    // Un geste rapide se prolonge un peu, comme une maquette posée sur un plateau.
    let { angle } = p.vise;
    const premier = p.trace[0],
      dernier = p.trace[p.trace.length - 1];
    if (lacher && premier && dernier && dernier.t > premier.t && e.timeStamp - dernier.t < 80 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const vitesse = (dernier.angle - premier.angle) / (dernier.t - premier.t);
      angle += borner(vitesse * 240, -1.4, 1.4);
    }
    changer({ angle, hauteur: p.vise.hauteur });
  }
  function rejouer() {
    if (lecture) {
      lire(false);
      return;
    }
    reprise.current = construction >= 7 ? 0 : construction;
    ouvrir(false);
    changer({ vue: "villa", construction: reprise.current });
    lire(true);
  }
  function basculer() {
    const el = bloc.current;
    if (!immersion && el) el.style.minHeight = el.offsetHeight + "px";
    agrandir(!immersion);
  }

  // La rangée des détails défile sur un panneau étroit : le détail choisi revient au centre.
  useEffect(() => {
    const boite = details.current;
    const actif = boite?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!boite || !actif || boite.scrollWidth <= boite.clientWidth) return;
    const gauche = actif.offsetLeft - boite.offsetLeft - (boite.clientWidth - actif.offsetWidth) / 2;
    const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
    boite.scrollTo({ left: Math.max(0, gauche), behavior: doux ? "auto" : "smooth" });
  }, [matiere, guide]);

  return (
    <section
      ref={bloc}
      className={styles.section}
      id="villa"
      aria-labelledby="villa-titre"
      data-pret={pret || undefined}
      data-nuit={nuit || undefined}
      data-grand={immersion || undefined}
    >
      <div
        className={styles.atelier}
        role={immersion ? "dialog" : undefined}
        aria-modal={immersion || undefined}
        aria-labelledby={immersion ? "villa-titre" : undefined}
      >
        <h2 id="villa-titre" className={styles.titre}>
          La lumière aussi <em>se dessine.</em>
        </h2>
        <div className={styles.espace}>
          <div className={styles.modele}>
            <Image
              src={villaDemonstration}
              fill
              placeholder="blur"
              style={{ objectFit: "contain" }}
              sizes="(max-width: 950px) 100vw, 66vw"
              fetchPriority="low"
              className={styles.apercu}
              alt="Villa de démonstration à deux niveaux avec brise-soleil, terrasse et bassin."
            />
            <canvas
              ref={toile}
              className={styles.toile}
              aria-hidden="true"
              onPointerDown={saisir}
              onPointerMove={tourner}
              onPointerUp={(e) => terminer(e, true)}
              onPointerLeave={quitter}
              onPointerCancel={(e) => terminer(e, false)}
              onLostPointerCapture={(e) => terminer(e, false)}
              data-plan={plan || undefined}
            />
            <span className={styles.synthese}>Image de synthèse</span>
          </div>
          {pret && (
            <>
              <div className={styles.outils}>
                <Bouton
                  nom="retour"
                  label="Rétablir la vue initiale"
                  agir={() => {
                    voir("villa");
                    changer(depart);
                  }}
                />
                <Bouton nom={immersion ? "fermer" : "agrandir"} label={immersion ? "Fermer le plein écran" : "Agrandir en plein écran"} agir={basculer} />
              </div>
              <div className={styles.rotation}>
                {!plan && <Bouton nom="gauche" label="Tourner vers la gauche" agir={() => changer({ angle: etat.angle - Math.PI / 6 })} />}
                <Bouton nom="moins" label="Éloigner la vue" agir={() => changer({ zoom: borner(zoom - 0.2, 0.8, 2) })} limite={zoom <= 0.81} />
                <Bouton nom="plus" label="Rapprocher la vue" agir={() => changer({ zoom: borner(zoom + 0.2, 0.8, 2) })} limite={zoom >= 1.99} />
                {!plan && <Bouton nom="droite" label="Tourner vers la droite" agir={() => changer({ angle: etat.angle + Math.PI / 6 })} />}
              </div>
            </>
          )}
        </div>
        <div className={styles.panneau}>
          {pret ? (
            <>
              {plan ? (
                <div className={styles.niveaux}>
                  {[false, true].map((etage) => (
                    <button type="button" key={String(etage)} aria-pressed={etat.etage === etage} onClick={() => changer({ etage })}>
                      {etage ? "Étage" : "Rez-de-chaussée"}
                    </button>
                  ))}
                </div>
              ) : (
                <Cadran heure={heure} choisir={(h) => changer({ heure: h })} />
              )}
              <div className={styles.explication} aria-live="polite">
                {guide ? (
                  <>
                    <div ref={details} className={styles.choix} role="group" aria-label="Détail architectural">
                      {(Object.keys(matieres) as Matiere[]).map((cle) => (
                        <button type="button" key={cle} aria-pressed={(matiere || "bois") === cle} onClick={() => decrire(cle)}>
                          {matieres[cle][0]}
                        </button>
                      ))}
                    </div>
                    <p>{matieres[matiere || "bois"][1]}</p>
                  </>
                ) : (
                  <p>
                    {plan
                      ? "Passez d’un niveau à l’autre pour voir comment les pièces s’organisent."
                      : vue === "ouverte"
                        ? "Sous la toiture, les chambres donnent sur la terrasse. Faites pivoter la villa pour les découvrir."
                        : vue === "eclatee"
                          ? "Les niveaux se séparent pour révéler la structure de la villa."
                          : construction < 7
                            ? "Du terrain nu au jardin, suivez la construction de la villa."
                            : "Faites pivoter la villa et touchez un matériau pour découvrir son rôle."}
                  </p>
                )}
              </div>
            </>
          ) : (
            <p>Les lames de bois filtrent le soleil devant les chambres. Au rez-de-chaussée, la terrasse prolonge le séjour jusqu’au bassin.</p>
          )}
        </div>
        {pret && (
          <div className={styles.barre}>
            <div className={styles.vues} role="group" aria-label="Vues de la maquette">
              {(Object.keys(vues) as Vue[]).map((cle) => (
                <button type="button" key={cle} aria-pressed={vue === cle} onClick={() => voir(cle)}>
                  <Icone nom={cle} />
                  {vues[cle]}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={guide}
                onClick={() => {
                  ouvrir(!guide);
                  decrire(null);
                }}
              >
                <Icone nom="matiere" />
                Matériaux
              </button>
            </div>
            <div className={styles.chantier}>
              <Bouton
                nom={lecture ? "pause" : "lecture"}
                label={lecture ? "Mettre en pause" : construction >= 7 ? "Rejouer la construction" : "Reprendre la construction"}
                agir={rejouer}
              />
              <label>
                {construction === 7 ? "Construction" : etape}
                <input
                  type="range"
                  min="0"
                  max="7"
                  step="0.05"
                  aria-label="Étape de construction"
                  aria-valuetext={etape}
                  value={construction}
                  onChange={(e) => {
                    ouvrir(false);
                    changer({ vue: "villa", construction: e.target.valueAsNumber });
                  }}
                />
              </label>
            </div>
          </div>
        )}
        <div className={styles.invitation}>
          {pret && !immersion && (
            <button
              type="button"
              aria-haspopup="dialog"
              className={styles.entree}
              onClick={() => {
                lire(false);
                entrer(true);
              }}
            >
              <svg width="21" height="21" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M4 19H2V3h11v16H8V5M17 7l4 4-4 4m4-4H11" />
              </svg>
              Visiter l’intérieur
            </button>
          )}
          {dedans && <VisiteInterieure fermer={() => entrer(false)} />}
          <Link className={styles.action} href="/parlons-de-votre-projet?prestation=architecture" onClick={() => agrandir(false)}>
            Parlons de votre projet{" "}
            <span>
              <Icone nom="fleche" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
