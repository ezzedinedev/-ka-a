/**
 * Envoi des formulaires publics à l'API Laravel (cahier des charges §5.3 : les données sont
 * contrôlées côté serveur, l'administration reçoit une notification). Le navigateur ne fait que
 * transmettre : toute règle qui compte est vérifiée par l'API.
 *
 * Tant que NEXT_PUBLIC_API_URL n'est pas défini, l'envoi répond « non-branche » et le formulaire
 * propose de joindre KAÏA directement : rien n'est perdu en silence.
 */

export type ResultatEnvoi =
  | { ok: true }
  | { ok: false; raison: "non-branche" | "reseau" | "serveur" | "trop" }
  | { ok: false; raison: "validation"; erreurs: Record<string, string[]> };

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

/** Demande de prestation (page « Parlons de votre projet »). */
export function envoyerDemande(donnees: FormData) {
  return envoyer("demandes", donnees);
}

/** Message libre (page Contact) : question, partenariat, candidature, presse. */
export function envoyerMessage(donnees: FormData) {
  return envoyer("messages", donnees);
}

async function envoyer(ressource: "demandes" | "messages", donnees: FormData): Promise<ResultatEnvoi> {
  if (!API) return { ok: false, raison: "non-branche" };
  try {
    const reponse = await fetch(`${API}/api/v1/${ressource}`, {
      method: "POST",
      body: donnees,
      headers: { Accept: "application/json" },
    });
    if (reponse.ok) return { ok: true };
    if (reponse.status === 422) {
      const corps = (await reponse.json().catch(() => null)) as { errors?: Record<string, string[]> } | null;
      return { ok: false, raison: "validation", erreurs: corps?.errors ?? {} };
    }
    if (reponse.status === 429) return { ok: false, raison: "trop" };
    return { ok: false, raison: "serveur" };
  } catch {
    return { ok: false, raison: "reseau" };
  }
}
