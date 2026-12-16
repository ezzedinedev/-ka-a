"use client";

import { useProfil } from "./profil";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useExpertises, usePage } from "@/features/contenus/contexte";
import dynamic from "next/dynamic";
import { useSceneDisponible } from "./scene-disponible";
import styles from "./expertises.module.css";

const Exploration = dynamic(() => import("./villa/exploration").then((m) => m.Exploration), {
  loading: () => (
    <div className={styles.maquette} role="status">
      Chargement de la maquette…
    </div>
  ),
});

function Fleche() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Un seul cadrage pour les trois ouvertures, quelle que soit la taille du support. */
function Decoupe({ id }: { id: string }) {
  return (
    <svg width="0" height="0" className={styles.decoupe} aria-hidden="true">
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <rect x="0" y=".15" width=".21" height=".74" rx=".032" ry=".05" />
          <rect x=".224" y="0" width=".56" height="1" rx=".032" ry=".05" />
          <rect x=".798" y=".085" width=".202" height=".74" rx=".032" ry=".05" />
        </clipPath>
      </defs>
    </svg>
  );
}

const parcours = {
  particulier: { slug: "villa-piscine", titre: "Construire une maison", metier: "architecture", action: "Concevoir ma maison" },
  entreprise: {
    slug: "restaurant-plein-air",
    titre: "Aménager un lieu de travail ou d’accueil",
    metier: "management-projets-construction",
    action: "Organiser mes travaux",
  },
  institution: { slug: "epp-abia-koumassi", titre: "Rénover un équipement public", metier: "etude-genie-civil", action: "Étudier mon projet" },
};
export function Expertises({ exemples }: { exemples: { slug: string; titre: string }[] }) {
  const { profil } = useProfil();
  const piste = profil ? parcours[profil] : null;
  const exemple = exemples.find((p) => p.slug === piste?.slug);
  const { expertisesChapeau } = usePage("page-accueil");
  const liste = useExpertises();
  const [{ indice, precedent }, afficher] = useState({ indice: 0, precedent: -1 });
  const choisir = (i: number) => afficher((etat) => (i === etat.indice ? etat : { indice: i, precedent: etat.indice }));
  const actif = liste[indice];
  const peut3d = useSceneDisponible();
  const [explorer, basculer] = useState(false);
  const recommandation = useRef<HTMLElement>(null);
  useEffect(() => {
    const bloc = recommandation.current;
    const doux = matchMedia("(prefers-reduced-motion: reduce)");
    if (!bloc || doux.matches || !("IntersectionObserver" in window)) return;

    // Le profil se choisit en haut de page. Attendre que la réponse entre dans le champ de lecture.
    let actif = true;
    let passage: ReturnType<typeof import("motion/mini").animate> | undefined;
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (!entree.isIntersecting) return;
        observateur.disconnect();
        const debut = performance.now();
        import("motion/mini")
          .then(({ animate }) => {
            // Sur une connexion lente, ne plus déplacer un texte déjà en cours de lecture.
            if (!actif || doux.matches || bloc.matches(":focus-within") || performance.now() - debut > 150) return;
            passage = animate(
              Array.from(bloc.children),
              { opacity: [0.65, 1], transform: ["translateY(10px)", "translateY(0px)"] },
              { duration: 0.38, delay: (i) => i * 0.055, ease: [0.16, 1, 0.3, 1] },
            );
          })
          .catch(() => {
            /* La recommandation est déjà lisible sans animation. */
          });
      },
      { threshold: 0.15 },
    );
    const terminer = () => {
      actif = false;
      observateur.disconnect();
      passage?.cancel();
    };
    observateur.observe(bloc);
    doux.addEventListener("change", terminer);
    return () => {
      doux.removeEventListener("change", terminer);
      terminer();
    };
  }, [profil]);
  const masque = useId();
  const rangee = useRef<HTMLDivElement>(null);

  // La pastille du métier choisi reste visible dans la rangée, sans faire défiler la page.
  useEffect(() => {
    const boite = rangee.current;
    const pastille = boite?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!boite || !pastille) return;
    const gauche = pastille.offsetLeft - (boite.clientWidth - pastille.offsetWidth) / 2;
    boite.scrollTo({ left: gauche, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [indice, explorer]);

  return (
    <section aria-labelledby="expertises-titre" className={styles.section}>
      <header className={styles.entete}>
        <h2 id="expertises-titre">Nos expertises</h2>
        <p data-explorer={explorer || undefined}>{expertisesChapeau}</p>
      </header>
      <div className={styles.composition}>
        <figure className={styles.apercu}>
          <div className={styles.outils}>
            <div className={styles.bascule} role="group" aria-label="Affichage des métiers">
              <button type="button" aria-pressed={!explorer} onClick={() => basculer(false)}>
                Photos
              </button>
              <button type="button" aria-pressed={explorer} onClick={() => basculer(true)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 1.8 22 7v10l-10 5.2L2 17V7zM2 7l10 5.2L22 7M12 12v10" />
                </svg>
                {peut3d ? "Maquette 3D" : "Plans"}
              </button>
            </div>
            {explorer && (
              <div className={styles.metiers} role="group" aria-label="Métier à explorer" ref={rangee}>
                {liste.map((m, i) => (
                  <button type="button" key={m.slug} aria-pressed={i === indice} onClick={() => choisir(i)}>
                    {m.court}
                  </button>
                ))}
              </div>
            )}
          </div>
          {explorer ? (
            <Exploration slug={actif.slug} />
          ) : (
            <>
              <Decoupe id={masque} />
              <div className={styles.triptyque} style={{ clipPath: `url(#${masque})` }}>
                {liste.map(
                  (metier, i) =>
                    (i === indice || i === precedent) && (
                      <div className={styles.vue} key={metier.slug} aria-hidden={i !== indice}>
                        <Image
                          src={metier.image}
                          alt={metier.alt}
                          fill
                          sizes="(max-width: 820px) 92vw, (min-width: 1696px) 844px, 50vw"
                          className={styles.photo}
                          style={{ objectPosition: metier.position }}
                          placeholder={metier.image.blurDataURL ? "blur" : "empty"}
                          fetchPriority={precedent === -1 ? "low" : "auto"}
                        />
                        {metier.synthese && <span className={styles.mention}>Image de synthèse</span>}
                      </div>
                    ),
                )}
              </div>
            </>
          )}
          <figcaption className={styles.legende} data-explorer={explorer || undefined}>
            <p>{actif.description}</p>
            {explorer && (
              <Link className={styles.guide} href={`/expertises/${actif.slug}`}>
                Découvrir le métier
              </Link>
            )}
          </figcaption>
        </figure>
        <nav aria-label="Fiches des expertises">
          <ul className={styles.liste}>
            {liste.map((metier, i) => (
              <li key={metier.slug}>
                <Link
                  className={styles.ligne}
                  href={`/expertises/${metier.slug}`}
                  data-apercu={i === indice || undefined}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") choisir(i);
                  }}
                  onFocus={() => choisir(i)}
                >
                  {metier.court}
                  <span className={styles.rond}>
                    <Fleche />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {piste && profil && (
        <aside ref={recommandation} aria-label="Piste pour votre projet" className={styles.parcours}>
          <h3>{piste.titre}</h3>
          {exemple && (
            <Link href={`/projets/${exemple.slug}`}>
              Voir le projet <strong>{exemple.titre}</strong>
            </Link>
          )}
          <Link href={`/parlons-de-votre-projet?profil=${profil}&prestation=${piste.metier}`}>
            {piste.action}
            <Fleche />
          </Link>
        </aside>
      )}
      <div className={styles.suite}>
        <Link className={styles.toutes} href="/expertises">
          Voir toutes les expertises
          <span className={styles.rond}>
            <Fleche />
          </span>
        </Link>
        <Link className={styles.guide} href="/expertises#orientation">
          Aidez-moi à choisir
        </Link>
      </div>
    </section>
  );
}
