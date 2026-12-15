"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { IconeCourriel, IconeTelephone, IconeWhatsApp } from "@/components/icones/icones";
import { CLE_PROFIL, PAYS, PRESTATIONS, PROFILS, type Option } from "@/features/demande/options";
import { COORDONNEES } from "./coordonnees";
import { EXPERTISES } from "./expertises-data";
import styles from "./parlons.module.css";

/* Les trois blancs de la phrase : listes partagées avec le formulaire de demande. */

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

/** Une case du cartouche : la valeur remonte à chaque nouveau choix. */
function Champ({ terme, valeur, large = false }: { terme: string; valeur: string; large?: boolean }) {
  return (
    <div className={`${styles.champ} ${large ? styles.champLarge : ""}`}>
      <dt className={styles.terme}>{terme}</dt>
      <dd className={styles.valeur}>
        <span key={valeur} className={styles.valeurTexte}>
          {valeur}
        </span>
      </dd>
    </div>
  );
}

/**
 * Fin de l'accueil : « Parlons de votre projet ». Plutôt qu'un formulaire, une phrase à compléter
 * (qui vous êtes, ce que vous cherchez, où), qui ouvre la demande de prestation déjà remplie.
 * À côté, la planche : la photo du métier choisi et un cartouche, le bloc-titre d'un plan, qui se
 * remplit à mesure. Le profil est celui choisi au premier écran, s'il l'a été.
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
      { threshold: 0.25 },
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

  const leProfil = PROFILS.find((p) => p.id === profil) ?? PROFILS[0];
  const laPrestation = PRESTATIONS.find((p) => p.id === prestation) ?? PRESTATIONS[0];
  const lePays = PAYS.find((p) => p.id === pays) ?? PAYS[0];
  const rang = Math.max(
    EXPERTISES.findIndex((e) => e.slug === prestation),
    0,
  );
  const metier = EXPERTISES[rang];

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

      <div className={styles.planche}>
        <Cadre
          className={styles.vue}
          fond="#fff"
          rayon="1.5rem"
          haut={
            <span className={styles.repere} aria-hidden="true">
              Métier{" "}
              <span key={metier.slug} className={styles.repereNumero}>
                {String(rang + 1).padStart(2, "0")}
              </span>
              <span className={styles.repereTotal}>/{String(EXPERTISES.length).padStart(2, "0")}</span>
            </span>
          }
        >
          {EXPERTISES.map((e) => (
            <Image
              key={e.slug}
              src={e.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 38vw, 100vw"
              placeholder="blur"
              className={styles.photo}
              style={{ objectPosition: e.position }}
              data-actif={e.slug === metier.slug || undefined}
            />
          ))}
          {metier.synthese && <span className={styles.synthese}>Image de synthèse</span>}
        </Cadre>

        <div className={styles.cartouche}>
          <p className={styles.cartoucheTete}>
            <span>Votre demande</span>
            <span className={styles.cartoucheMarque}>KAÏA</span>
          </p>
          <dl className={styles.champs}>
            <Champ terme="Maître d’ouvrage" valeur={leProfil.libelle} />
            <Champ terme="Lieu" valeur={lePays.libelle} />
            <Champ terme="Mission" valeur={laPrestation.libelle} large />
          </dl>
        </div>
      </div>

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
