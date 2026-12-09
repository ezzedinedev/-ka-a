export type Role = "direction" | "administration" | "client" | "entreprise";
export type Utilisateur = { id: number; name: string; email: string; role: Role };
type Erreurs = Record<string, string[]>;

const origine = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ?? "";

export class ErreurSession extends Error {
  constructor(
    public readonly statut: number,
    message: string,
    public readonly erreurs: Erreurs = {},
  ) {
    super(message);
  }
}

function jetonCsrf() {
  const cookie = document.cookie.split("; ").find((entree) => entree.startsWith("XSRF-TOKEN="));
  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : "";
}

async function appeler(chemin: string, options: RequestInit) {
  try {
    return await fetch(origine + chemin, { ...options, credentials: "include", cache: "no-store" });
  } catch (erreur) {
    if (options.signal?.aborted) throw erreur;
    throw new ErreurSession(0, "Connexion au service impossible. Vérifiez votre connexion et réessayez.");
  }
}

async function preparerCsrf(signal?: AbortSignal | null) {
  const reponse = await appeler("/sanctum/csrf-cookie", { headers: { Accept: "application/json" }, signal });
  const jeton = jetonCsrf();
  if (!reponse.ok || !jeton)
    throw new ErreurSession(reponse.status, "Impossible d’ouvrir la session. Vérifiez que votre navigateur accepte les cookies et réessayez.");
  return jeton;
}

export async function requeteSession<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  if (!chemin.startsWith("/api/v1/")) throw new Error("Chemin de l’API invalide.");
  const entetes = new Headers(options.headers);
  entetes.set("Accept", "application/json");
  if (typeof options.body === "string") entetes.set("Content-Type", "application/json");
  const ecriture = !["GET", "HEAD", "OPTIONS"].includes((options.method ?? "GET").toUpperCase());
  if (ecriture) entetes.set("X-XSRF-TOKEN", jetonCsrf() || (await preparerCsrf(options.signal)));

  let reponse = await appeler(chemin, { ...options, headers: entetes });
  if (ecriture && reponse.status === 419) {
    entetes.set("X-XSRF-TOKEN", await preparerCsrf(options.signal));
    reponse = await appeler(chemin, { ...options, headers: entetes });
  }
  if (reponse.status === 204) return undefined as T;
  const corps = await reponse.json().catch(() => null);
  if (!reponse.ok) {
    const messages: Record<number, string> = {
      401: "Votre session a expiré. Reconnectez-vous.",
      403: "Votre compte ne dispose pas de cet accès.",
      419: "Votre session a expiré. Actualisez la page et réessayez.",
      422: "Vérifiez les champs indiqués.",
      429: "Trop de tentatives. Patientez avant de réessayer.",
    };
    throw new ErreurSession(reponse.status, messages[reponse.status] ?? "Le service est indisponible. Réessayez dans un instant.", corps?.errors ?? {});
  }
  if (corps === null) throw new ErreurSession(reponse.status, "Réponse du service illisible. Réessayez dans un instant.");
  return corps as T;
}
