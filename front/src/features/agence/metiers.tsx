import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Cadre } from "@/components/cadre/cadre";
import styles from "./metiers.module.css";

type Metier = { slug: string; court: string; titre: string; image: StaticImageData; position: string };

/**
 * Les huit métiers en planche de photos, deux rangées de quatre, chacun vers sa page.
 * Sur grand écran, la photo survolée (ou atteinte au clavier) s'élargit dans sa rangée comme une
 * lame de brise-soleil qui s'ouvre, et montre l'intitulé complet du métier. Sur petit écran :
 * une grille de deux colonnes. Tout est en CSS : rien ne dépend du script ni du mode doux.
 * Au repos, une photo par rangée est ouverte (data-ouverte), la première en haut, la dernière
 * en bas : la planche a son rythme et montre qu'elle s'ouvre.
 * La photo est décorative (alt vide) : le nom du métier fait le texte du lien.
 */
export function Metiers({ metiers }: { metiers: readonly Metier[] }) {
  const rangees = [metiers.slice(0, 4), metiers.slice(4)];
  return (
    <div className={styles.planche} data-fiche="">
      {rangees.map((rangee, r) => (
        <ul key={r} className={styles.rangee}>
          {rangee.map((m, i) => {
            const rang = r * 4 + i;
            return (
              <li key={m.slug} className={styles.carte} data-fait="" data-ouverte={(r === 0 ? i === 0 : i === rangee.length - 1) ? "" : undefined}>
                <Link href={`/expertises/${m.slug}`} className={styles.lien}>
                  <Cadre
                    className={styles.cadre}
                    fond="#fff"
                    rayon="1.5rem"
                    haut={
                      <span className={styles.numero} aria-hidden="true">
                        {String(rang + 1).padStart(2, "0")}
                      </span>
                    }
                  >
                    <Image
                      src={m.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 40vw, 50vw"
                      className={styles.photo}
                      style={{ objectPosition: m.position || undefined }}
                    />
                    <span className={styles.voile} aria-hidden="true" />
                    <span className={styles.texte}>
                      <span className={styles.nom}>{m.court}</span>
                      {m.titre.toLowerCase() !== m.court.toLowerCase() && <span className={styles.titre}>{m.titre}</span>}
                    </span>
                    <span className={styles.fleche} aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                        <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </Cadre>
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
