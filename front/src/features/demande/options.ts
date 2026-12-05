/**
 * Listes de la demande de prestation, communes à la phrase de l'accueil et au formulaire.
 * Profils : cahier des charges §1.1. Prestations : les huit du catalogue (§4), slugs des pages
 * d'expertise. Types de projet : catégories du portfolio (§5.1). Pays : ceux où KAÏA intervient.
 * Délais : proposition, à faire valider par KAÏA.
 */

export type Option = { readonly id: string; readonly texte: string };

export const PROFILS = [
  { id: "particulier", texte: "un particulier", libelle: "Particulier" },
  { id: "entreprise", texte: "une entreprise", libelle: "Entreprise" },
  { id: "institution", texte: "une institution", libelle: "Institution" },
] as const;

/** `texte` se lit après « un accompagnement en » ; `libelle` est l'intitulé officiel. */
export const PRESTATIONS = [
  { id: "architecture", texte: "architecture", libelle: "Architecture" },
  { id: "etude-genie-civil", texte: "génie civil", libelle: "Étude génie civil" },
  { id: "management-projets-construction", texte: "gestion de projets", libelle: "Management et gestion des projets de construction" },
  { id: "urbanisme-amenagement-territorial", texte: "urbanisme", libelle: "Urbanisme, étude d’aménagement et de développement territorial" },
  { id: "gestion-patrimoine", texte: "gestion de patrimoine", libelle: "Gestion de patrimoine" },
  { id: "recherche-innovation-developpement", texte: "recherche et innovation", libelle: "Recherche, innovation et développement" },
  { id: "solutions-digitales", texte: "solutions digitales", libelle: "Étude et création de solution digitale" },
  { id: "formation-expertise-conseil", texte: "formation et conseil", libelle: "Formation, expertise et conseil professionnel" },
] as const;

export const PAYS = [
  { id: "ci", texte: "en Côte d’Ivoire", libelle: "Côte d’Ivoire" },
  { id: "bf", texte: "au Burkina Faso", libelle: "Burkina Faso" },
  { id: "autre", texte: "dans un autre pays", libelle: "Autre pays" },
] as const;

export const TYPES = [
  { id: "residentiel", texte: "résidentiel" },
  { id: "hotelier", texte: "hôtelier" },
  { id: "tertiaire", texte: "tertiaire" },
  { id: "institutionnel", texte: "institutionnel" },
  { id: "urbain", texte: "urbain" },
  { id: "autre", texte: "d’un autre type" },
] as const;

export const DELAIS = [
  { id: "des-que-possible", texte: "Dès que possible" },
  { id: "3-mois", texte: "Dans les trois mois" },
  { id: "6-mois", texte: "Dans les six mois" },
  { id: "plus-tard", texte: "Plus tard" },
  { id: "a-definir", texte: "À définir ensemble" },
] as const;

export const CLE_PROFIL = "kaia:profil"; // la même que le sélecteur « Vous êtes » du premier écran

/** L'identifiant s'il figure dans la liste, sinon undefined (valeur d'URL inconnue ignorée). */
export function choisir<T extends Option>(liste: readonly T[], id: string | null | undefined): T["id"] | undefined {
  return liste.find((o) => o.id === id)?.id;
}

/** « Où en êtes-vous ? » : plusieurs réponses possibles. */
export const AVANCEMENTS = [
  { id: "terrain", texte: "Terrain disponible" },
  { id: "plans", texte: "Plans ou esquisses existants" },
  { id: "financement", texte: "Financement réuni" },
  { id: "autorisations", texte: "Autorisations obtenues" },
  { id: "existant", texte: "Bâtiment existant à transformer" },
] as const;

export const CONTACTS = [
  { id: "telephone", texte: "Téléphone" },
  { id: "whatsapp", texte: "WhatsApp" },
  { id: "email", texte: "E-mail" },
] as const;

export const CRENEAUX = [
  { id: "matin", texte: "Le matin" },
  { id: "apres-midi", texte: "L’après-midi" },
  { id: "indifferent", texte: "Peu importe" },
] as const;

/** Indicatifs proposés ; « autre » laisse saisir le numéro complet avec son +. */
export const INDICATIFS = [
  { id: "+225", texte: "+225", pays: "ci" },
  { id: "+226", texte: "+226", pays: "bf" },
  { id: "autre", texte: "Autre", pays: "autre" },
] as const;
