"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/icones/interface";
import { ecran } from "@/features/espace/ecran";
import { ErreurSession, requeteSession } from "@/lib/api-session";
import type { ImageValeur } from "./catalogue";
import styles from "./editeur.module.css";

/**
 * Les champs d'image du tableau de bord. Une image choisie s'affiche aussitôt (aperçu local) pendant
 * son envoi ; l'API la réencode et renvoie sa référence (fichier, dimensions, aperçu flou), que le
 * contenu garde avec son texte de remplacement. Plusieurs images partent en parallèle, trois à la fois.
 */

export type ImageRef = ImageValeur;

const ACCEPTE = "image/jpeg,image/png,image/webp";
const POIDS_MAX = 20 * 1024 * 1024;

/** L'adresse publique d'une image déposée (relayée vers l'API par next.config). */
export const srcImage = (fichier: string) => `/api/v1/medias/${fichier}`;

function verifier(fichier: File): string | null {
  if (!ACCEPTE.split(",").includes(fichier.type)) return "Formats acceptés : JPEG, PNG ou WebP.";
  if (fichier.size > POIDS_MAX) return "Cette image dépasse 20 Mo.";
  return null;
}

async function envoyer(fichier: File): Promise<Omit<ImageRef, "alt">> {
  const corps = new FormData();
  corps.append("image", fichier);
  return requeteSession("/api/v1/administration/medias", { method: "POST", body: corps });
}

function message(erreur: unknown) {
  if (erreur instanceof ErreurSession) return Object.values(erreur.erreurs).flat()[0] ?? erreur.message;
  return "L’envoi a échoué. Réessayez.";
}

/** Un envoi en cours : l'aperçu local et, en cas d'échec, la raison. */
type Envoi = { id: string; apercu: string; nom: string; erreur?: string };

function useApercus() {
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  return (fichier: File) => {
    const url = URL.createObjectURL(fichier);
    urls.current.push(url);
    return url;
  };
}

function Vignette({ src, enCours, erreur, alt }: { src: string; enCours?: boolean; erreur?: string; alt: string }) {
  return (
    <div className={styles.vignette} data-etat={erreur ? "erreur" : enCours ? "envoi" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local ou image déposée, affichée telle quelle */}
      <img src={src} alt={alt} />
      {enCours && <span className={styles.vignetteEtat}>Envoi…</span>}
      {erreur && <span className={styles.vignetteEtat}>{erreur}</span>}
    </div>
  );
}

/** Une image, facultative : sans elle, le site garde l'image actuelle (montrée à titre d'aperçu). */
export function ChampImage({
  id,
  valeur,
  actuelle,
  changer,
  desactive,
}: {
  id: string;
  valeur: ImageRef | undefined;
  actuelle?: string;
  changer: (v: ImageRef | undefined) => void;
  desactive?: boolean;
}) {
  const apercu = useApercus();
  const [envoi, definirEnvoi] = useState<Envoi | null>(null);

  async function choisir(fichiers: FileList | null) {
    const fichier = fichiers?.[0];
    if (!fichier) return;
    const local = apercu(fichier);
    const probleme = verifier(fichier);
    definirEnvoi({ id: local, apercu: local, nom: fichier.name, erreur: probleme ?? undefined });
    if (probleme) return;
    try {
      const ref = await envoyer(fichier);
      changer({ ...ref, alt: valeur?.alt ?? "" });
      definirEnvoi(null);
    } catch (e) {
      definirEnvoi({ id: local, apercu: local, nom: fichier.name, erreur: message(e) });
    }
  }

  const src = envoi?.apercu ?? (valeur ? srcImage(valeur.fichier) : actuelle);
  return (
    <div className={styles.image}>
      {src ? <Vignette src={src} enCours={!!envoi && !envoi.erreur} erreur={envoi?.erreur} alt="" /> : <div className={styles.vignetteVide}>Aucune image</div>}
      <div className={styles.imageCote}>
        <p className={ecran.aide}>{valeur ? "Nouvelle image, à publier." : actuelle ? "Image actuelle du site." : "Pas encore d’image."}</p>
        <div className={styles.elementActions}>
          <label className={ecran.bouton} data-variante="secondaire" data-desactive={desactive || undefined}>
            <Icone nom="image" taille={16} />
            {valeur || actuelle ? "Remplacer l’image" : "Choisir une image"}
            <input type="file" accept={ACCEPTE} className="sr-only" disabled={desactive} onChange={(e) => void choisir(e.target.files)} />
          </label>
          {valeur && (
            <button type="button" className={styles.petit} data-ton="danger" onClick={() => changer(undefined)}>
              <Icone nom="corbeille" taille={14} />
              Revenir à l’image actuelle
            </button>
          )}
        </div>
        {valeur && (
          <div className={ecran.champ}>
            <label htmlFor={`${id}-alt`}>Ce que montre l’image</label>
            <input
              id={`${id}-alt`}
              maxLength={300}
              value={valeur.alt}
              placeholder="Par exemple : la façade sur rue, au coucher du soleil."
              onChange={(e) => changer({ ...valeur, alt: e.target.value })}
            />
            <p className={ecran.aide}>Lu par les lecteurs d’écran et les moteurs de recherche. Décrivez ce qu’on voit, sans « image de ».</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Plusieurs images, dans l'ordre : chacune a son texte de remplacement et un nom facultatif. */
export function ChampImages({
  id,
  valeur,
  maximum,
  changer,
  desactive,
}: {
  id: string;
  valeur: ImageRef[];
  maximum: number;
  changer: (v: ImageRef[]) => void;
  desactive?: boolean;
}) {
  const apercu = useApercus();
  const [envois, definirEnvois] = useState<Envoi[]>([]);
  // La liste à jour, pour les envois qui se terminent l'un après l'autre.
  const courante = useRef(valeur);
  courante.current = valeur;

  async function ajouter(fichiers: FileList | null) {
    if (!fichiers) return;
    const place = maximum - courante.current.length - envois.filter((e) => !e.erreur).length;
    const liste = Array.from(fichiers).slice(0, Math.max(0, place));
    const nouveaux = liste.map((f) => {
      const url = apercu(f);
      return { fichier: f, envoi: { id: url, apercu: url, nom: f.name, erreur: verifier(f) ?? undefined } };
    });
    definirEnvois((e) => [...e, ...nouveaux.map((n) => n.envoi)]);
    const file = nouveaux.filter((n) => !n.envoi.erreur);
    // Les envois se terminent dans le désordre : les images du lot gardent l'ordre de la sélection.
    const rang = new Map<string, number>();
    const travailleur = async () => {
      for (let n = file.shift(); n; n = file.shift()) {
        try {
          const ref = await envoyer(n.fichier);
          rang.set(ref.fichier, nouveaux.indexOf(n));
          const nouvelle = { ...ref, alt: "" };
          const autres = courante.current.filter((i) => !rang.has(i.fichier));
          const duLot = [...courante.current.filter((i) => rang.has(i.fichier)), nouvelle].sort((x, y) => rang.get(x.fichier)! - rang.get(y.fichier)!);
          courante.current = [...autres, ...duLot];
          changer(courante.current);
          const fini = n.envoi.id;
          definirEnvois((e) => e.filter((x) => x.id !== fini));
        } catch (e) {
          const rate = n.envoi.id;
          definirEnvois((liste) => liste.map((x) => (x.id === rate ? { ...x, erreur: message(e) } : x)));
        }
      }
    };
    await Promise.all([travailleur(), travailleur(), travailleur()]);
  }

  const remplacer = (i: number, image: ImageRef) => changer(valeur.map((v, k) => (k === i ? image : v)));
  const deplacer = (i: number, sens: -1 | 1) => {
    const copie = [...valeur];
    [copie[i], copie[i + sens]] = [copie[i + sens], copie[i]];
    changer(copie);
  };

  return (
    <div className={styles.images}>
      {valeur.length > 0 && (
        <ol className={styles.grilleImages}>
          {valeur.map((image, i) => (
            <li key={image.fichier} className={styles.carteImage}>
              <Vignette src={srcImage(image.fichier)} alt="" />
              <div className={ecran.champ}>
                <label htmlFor={`${id}-${i}-alt`}>Ce que montre l’image {i + 1}</label>
                <input id={`${id}-${i}-alt`} maxLength={300} value={image.alt} onChange={(e) => remplacer(i, { ...image, alt: e.target.value })} />
              </div>
              <div className={ecran.champ}>
                <label htmlFor={`${id}-${i}-nom`}>Nom court (facultatif)</label>
                <input
                  id={`${id}-${i}-nom`}
                  maxLength={80}
                  value={image.nom ?? ""}
                  placeholder="La façade, Le séjour…"
                  onChange={(e) => remplacer(i, { ...image, nom: e.target.value })}
                />
              </div>
              <div className={styles.elementActions}>
                <button type="button" className={styles.petit} disabled={i === 0} onClick={() => deplacer(i, -1)} aria-label={`Avancer l’image ${i + 1}`}>
                  Avancer
                </button>
                <button
                  type="button"
                  className={styles.petit}
                  disabled={i === valeur.length - 1}
                  onClick={() => deplacer(i, 1)}
                  aria-label={`Reculer l’image ${i + 1}`}
                >
                  Reculer
                </button>
                <button
                  type="button"
                  className={styles.petit}
                  data-ton="danger"
                  onClick={() => changer(valeur.filter((_, k) => k !== i))}
                  aria-label={`Retirer l’image ${i + 1}`}
                >
                  <Icone nom="corbeille" taille={14} />
                  Retirer
                </button>
              </div>
            </li>
          ))}
          {envois.map((envoi) => (
            <li key={envoi.id} className={styles.carteImage}>
              <Vignette src={envoi.apercu} enCours={!envoi.erreur} erreur={envoi.erreur} alt="" />
              <p className={ecran.aide}>{envoi.nom}</p>
              {envoi.erreur && (
                <button type="button" className={styles.petit} onClick={() => definirEnvois((e) => e.filter((x) => x.id !== envoi.id))}>
                  Fermer
                </button>
              )}
            </li>
          ))}
        </ol>
      )}
      {valeur.length === 0 && envois.length > 0 && (
        <ol className={styles.grilleImages}>
          {envois.map((envoi) => (
            <li key={envoi.id} className={styles.carteImage}>
              <Vignette src={envoi.apercu} enCours={!envoi.erreur} erreur={envoi.erreur} alt="" />
              <p className={ecran.aide}>{envoi.nom}</p>
            </li>
          ))}
        </ol>
      )}
      {valeur.length < maximum && (
        <label className={ecran.bouton} data-variante="secondaire" data-desactive={desactive || undefined}>
          <Icone nom="plus" taille={16} />
          Ajouter des images
          <input
            type="file"
            accept={ACCEPTE}
            multiple
            className="sr-only"
            disabled={desactive}
            onChange={(e) => {
              void ajouter(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      )}
      <p className={ecran.aide}>
        JPEG, PNG ou WebP, 20 Mo au plus, 600 × 400 pixels au moins. {valeur.length} / {maximum}.
      </p>
    </div>
  );
}
