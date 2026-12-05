"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconeCourriel, IconeTelephone, IconeWhatsApp } from "@/components/icones/icones";
import { COORDONNEES } from "./coordonnees";
import styles from "./parlons.module.css";

/* Les trois blancs de la phrase. Les profils sont ceux du cahier des charges (§1.1), les
   prestations les huit du catalogue (§4), les pays ceux où KAÏA est présente. */
const PROFILS = [
  { id: "particulier", texte: "un particulier" },
  { id: "entreprise", texte: "une entreprise" },
  { id: "institution", texte: "une institution" },
] as const;

const PRESTATIONS = [
  { id: "architecture", texte: "architecture" },
  { id: "etude-genie-civil", texte: "génie civil" },
  { id: "management-projets-construction", texte: "gestion de projets" },
  { id: "urbanisme-amenagement-territorial", texte: "urbanisme" },
  { id: "gestion-patrimoine", texte: "gestion de patrimoine" },
  { id: "recherche-innovation-developpement", texte: "recherche et innovation" },
  { id: "solutions-digitales", texte: "solutions digitales" },
  { id: "formation-expertise-conseil", texte: "formation et conseil" },
] as const;

const PAYS = [
  { id: "ci", texte: "en Côte d’Ivoire" },
  { id: "bf", texte: "au Burkina Faso" },
  { id: "autre", texte: "dans un autre pays" },
] as const;

type Option = { readonly id: string; readonly texte: string };
const CLE_PROFIL = "kaia:profil"; // la même que le sélecteur « Vous êtes » du premier écran

function Chevron() {
  return (
    <svg className={styles.chevron} width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 5.5 7 9l3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Un blanc de la phrase : le mot choisi, et par-dessus un vrai menu natif, invisible. */
function Blanc({ etiquette, valeur, options, choisir }: { etiquette: string; valeur: string; options: readonly Option[]; choisir: (v: string) => void }) {
  const choix = options.find((o) => o.id === valeur) ?? options[0];
  return (
    <span className={styles.blanc}>
      <span key={choix.id} className={styles.blancTexte}>
        {choix.texte}
      </span>
      <Chevron />
      <select aria-label={etiquette} value={choix.id} onChange={(e) => choisir(e.target.value)} className={styles.menu}>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.texte}
          </option>
        ))}
      </select>
    </span>
  );
}

/**
 * Fin de l'accueil : « Parlons de votre projet ». Plutôt qu'un formulaire, une phrase à compléter
 * (qui vous êtes, ce que vous cherchez, où), qui ouvre la demande de prestation déjà remplie.
 * Le profil est celui choisi au premier écran, s'il l'a été.
 */
export function Parlons() {
  const [profil, setProfil] = useState<string>(PROFILS[0].id);
  const [prestation, setPrestation] = useState<string>(PRESTATIONS[0].id);
  const [pays, setPays] = useState<string>(PAYS[0].id);
  const [vu, setVu] = useState(false);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const garde = localStorage.getItem(CLE_PROFIL);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du stockage après l'hydratation
      if (PROFILS.some((p) => p.id === garde)) setProfil(garde!);
    } catch {
      // stockage indisponible
    }
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([x]) => {
        if (x.isIntersecting) {
          setVu(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const choisirProfil = (v: string) => {
    setProfil(v);
    try {
      localStorage.setItem(CLE_PROFIL, v);
    } catch {
      // idem
    }
  };

  const nous = profil !== "particulier";
  const lien = `/parlons-de-votre-projet?${new URLSearchParams({ profil, prestation, pays })}`;

  return (
    <section ref={section} aria-labelledby="parlons-titre" className={styles.section} data-vu={vu || undefined}>
      <h2 id="parlons-titre" className={styles.titre}>
        Parlons de votre projet
      </h2>

      <p className={styles.phrase}>
        <span className={styles.ligne}>
          {nous ? "Nous sommes " : "Je suis "}
          <Blanc etiquette="Vous êtes" valeur={profil} options={PROFILS} choisir={choisirProfil} />
        </span>{" "}
        <span className={styles.ligne}>
          {nous ? "et nous cherchons" : "et je cherche"} un accompagnement en{" "}
          <Blanc etiquette="Prestation souhaitée" valeur={prestation} options={PRESTATIONS} choisir={setPrestation} />
        </span>{" "}
        <span className={styles.ligne}>
          pour un projet <Blanc etiquette="Lieu du projet" valeur={pays} options={PAYS} choisir={setPays} />.
        </span>
      </p>

      <div className={styles.bas}>
        <Link href={lien} className={styles.action}>
          Parlons-en
          <span className={styles.pastille}>
            <Fleche />
          </span>
        </Link>

        <ul className={styles.direct} aria-label="Nous joindre directement">
          <li>
            <a href={COORDONNEES.telephone.lien} className={styles.contact}>
              <span className={styles.icone}>
                <IconeTelephone />
              </span>
              {COORDONNEES.telephone.affiche}
            </a>
          </li>
          <li>
            <a href={`mailto:${COORDONNEES.courriel}`} className={styles.contact}>
              <span className={styles.icone}>
                <IconeCourriel />
              </span>
              {COORDONNEES.courriel}
            </a>
          </li>
          <li>
            <a href={COORDONNEES.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.contact}>
              <span className={`${styles.icone} ${styles.iconeMarque}`}>
                <IconeWhatsApp />
              </span>
              WhatsApp
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
