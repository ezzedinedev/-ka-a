import type { Role } from "@/lib/api-session";
import type { NomIcone } from "@/components/icones/interface";

export const libellesRoles: Record<Role, string> = {
  direction: "Direction",
  administration: "Administration",
  client: "Client",
  entreprise: "Entreprise",
};

export const estInterne = (role: Role) => role === "direction" || role === "administration";

/** Première page d'un compte une fois connecté. */
export const accueilDe = (role: Role) => (estInterne(role) ? "/administration" : "/espace-client/suivi");

/** Un retour après connexion n'accepte qu'un chemin de l'espace, jamais une adresse extérieure. */
export function retourSur(chemin: string | null, role: Role) {
  if (!chemin || !/^\/(administration|espace-client\/suivi)(\/|\?|$)/.test(chemin)) return accueilDe(role);
  return chemin.startsWith("/administration") === estInterne(role) ? chemin : accueilDe(role);
}

export type Rubrique = { href: string; libelle: string; icone: NomIcone; compteur?: "reception" };

export const rubriques: Record<"interne" | "externe", Rubrique[]> = {
  interne: [
    { href: "/administration", libelle: "Tableau de bord", icone: "tableau" },
    { href: "/administration/demandes", libelle: "Réception", icone: "reception", compteur: "reception" },
    { href: "/administration/chantiers", libelle: "Chantiers", icone: "chantier" },
    { href: "/administration/contenus", libelle: "Contenus du site", icone: "contenu" },
    { href: "/administration/comptes", libelle: "Comptes", icone: "comptes" },
  ],
  externe: [{ href: "/espace-client/suivi", libelle: "Mes chantiers", icone: "chantier" }],
};
