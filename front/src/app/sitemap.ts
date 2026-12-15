import type { MetadataRoute } from "next";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import { adresseAccueil } from "@/features/agence/identite-site";
import { projetsPublies } from "@/features/contenus/publications";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Projets du code et projets ajoutés depuis le tableau de bord, dès qu'ils ont une fiche.
  const fiches = (await projetsPublies()).filter((p) => p.aUneFiche);
  const chemins = [
    "/",
    "/agence",
    "/expertises",
    ...EXPERTISES.map(({ slug }) => `/expertises/${slug}`),
    "/projets",
    ...fiches.map(({ slug }) => `/projets/${slug}`),
    "/contact",
    "/parlons-de-votre-projet",
    "/mentions-legales",
    "/confidentialite",
  ];

  return chemins.map((chemin) => ({ url: new URL(chemin, adresseAccueil).href }));
}
