import { adresseAccueil, identiteAgence } from "./identite-site";

type Fiche = { slug: string; titre: string };
type Page = { chemin: "/parlons-de-votre-projet"; titre: string } | { chemin: "/expertises" | "/projets"; titre: string; fiches: Fiche[] };

/** Ne décrire que les fiches accessibles par les liens publics, avec les titres du CMS. */
export function PageStructuree(props: Page) {
  const url = new URL(props.chemin, adresseAccueil).href;
  const liste = "fiches" in props ? props.fiches : undefined;
  const donnees = {
    "@context": "https://schema.org",
    "@type": liste ? "CollectionPage" : "ContactPage",
    "@id": url + "#page",
    url,
    name: props.titre,
    inLanguage: "fr",
    publisher: identiteAgence,
    isPartOf: { "@type": "WebSite", url: adresseAccueil.origin, name: identiteAgence.name },
    mainEntity: liste
      ? {
          "@type": "ItemList",
          numberOfItems: liste.length,
          itemListElement: liste.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.titre, url: url + "/" + f.slug })),
        }
      : identiteAgence,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, "\\u003c") }} />;
}
