import { horloge } from "./visite";
import styles from "./visite.module.css";

const traces = {
  agrandir: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  fermer: "M5 5l14 14M5 19 19 5",
  retour: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
  gauche: "m10 5-7 7 7 7M3 12h18",
  droite: "m14 5 7 7-7 7M3 12h18",
  plus: "M4 12h16M12 4v16",
  moins: "M4 12h16",
  villa: "m3 7 9-4 9 4-9 4-9-4v10l9 4 9-4V7m-9 4v10",
  ouverte: "M3 7v10l9 4 9-4V7l-9 4-9-4m9 4v10M3 7l9-4 9 4",
  eclatee: "m2 6 10-4 10 4-10 4L2 6m0 6 10 4 10-4M2 18l10 4 10-4",
  plan: "M3 3h18v18H3zM11 3v9H3m14 0h4m-10 5v4",
  lecture: "M6 3 20 12 6 21Z",
  pause: "M8 5v14M16 5v14",
  fleche: "M5 19 19 5M6 5h13v13",
  matiere: "m4 4 5-2 7 3 4-1v16l-4 1-7-3-5 2ZM9 2v16M16 5v16",
};

export function Icone({ nom }: { nom: keyof typeof traces }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.65"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={traces[nom]} />
    </svg>
  );
}

export function Bouton({ nom, label, agir, limite = false }: { nom: keyof typeof traces; label: string; agir: () => void; limite?: boolean }) {
  return (
    <button type="button" className={styles.rond} aria-label={label} title={label} onClick={agir} disabled={limite}>
      <Icone nom={nom} />
    </button>
  );
}

export function Cadran({ heure, choisir }: { heure: number; choisir: (h: number) => void }) {
  const t = (heure - 6) / 14;
  return (
    <div className={styles.cadran}>
      <label className={styles.indication} htmlFor="villa-heure">
        Déplacez le soleil <strong>{horloge(heure)}</strong>
      </label>
      <div className={styles.arc}>
        <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 300 60">
          <path d="M0 54 Q150 -38 300 54" fill="none" stroke="currentColor" strokeDasharray="2 4" />
          <path d="M0 54 Q150 -38 300 54" fill="none" stroke="currentColor" strokeWidth="1.6" pathLength="1" strokeDasharray={t + " 1"} />
        </svg>
        <span className={styles.soleil} style={{ left: t * 100 + "%", top: ((54 - 184 * t * (1 - t)) / 60) * 100 + "%" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            {heure < 18.75 ? (
              <>
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4" />
              </>
            ) : (
              <path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z" />
            )}
          </svg>
        </span>
        <input
          type="range"
          min="6"
          max="20"
          step="0.25"
          id="villa-heure"
          value={heure}
          aria-valuetext={horloge(heure)}
          onChange={(e) => choisir(e.target.valueAsNumber)}
        />
      </div>
      <div className={styles.moments}>
        {(
          [
            [6, "Aube"],
            [12, "Midi"],
            [17.5, "Soir"],
            [20, "Nuit"],
          ] as const
        ).map(([h, nom]) => (
          <button type="button" key={nom} onClick={() => choisir(h)}>
            {nom}
          </button>
        ))}
      </div>
    </div>
  );
}
