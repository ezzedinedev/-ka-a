import type { MetadataRoute } from "next";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import { adresseAccueil } from "@/features/agence/identite-site";
import { AVEC_FICHE } from "@/features/projets/projets-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const chemins = [
    "/",
    "/agence",
    "/expertises",
    ...EXPERTISES.map(({ slug }) => `/expertises/${slug}`),
    "/projets",
    ...AVEC_FICHE.map(({ slug }) => `/projets/${slug}`),
    "/contact",
    "/parlons-de-votre-projet",
    "/mentions-legales",
    "/confidentialite",
  ];

  return chemins.map((chemin) => ({ url: new URL(chemin, adresseAccueil).href }));
}
