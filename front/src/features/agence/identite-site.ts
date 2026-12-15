// Même domaine pour les adresses canoniques, les aperçus de partage et les données structurées :
// cabinetkaia.com, sans www (la forme en www y est redirigée, voir next.config.ts).
export const adresseAccueil = new URL("/", process.env.NEXT_PUBLIC_SITE_URL ?? "https://cabinetkaia.com");

export const identiteAgence = {
  "@type": "Organization",
  "@id": new URL("#agence", adresseAccueil).href,
  name: "KAÏA",
  alternateName: "KAIA",
  // Sans barre finale, comme l'adresse canonique de l'accueil.
  url: adresseAccueil.origin,
} as const;
