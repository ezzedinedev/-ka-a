import type { Metadata } from "next";
import { GlassHighlight } from "@/components/glass-highlight";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { SiteNav } from "@/components/site-nav/site-nav";
import { Demarche } from "@/features/accueil/demarche";
import { Expertises } from "@/features/accueil/expertises";
import { Hero } from "@/features/accueil/hero";
import { Manifeste } from "@/features/accueil/manifeste";
import { Parlons } from "@/features/accueil/parlons";
import { Projets } from "@/features/accueil/projets";
import { Atelier } from "@/features/accueil/villa/atelier";
import { adresseAccueil, identiteAgence } from "@/features/agence/identite-site";
import { projetsPublies } from "@/features/contenus/publications";
import { Splash } from "@/features/splash/splash";

const titre = "KAÏA · Agence d’architecture et de développement immobilier";
const description =
  "KAÏA accompagne les projets d’architecture et de construction en Côte d’Ivoire et au Burkina Faso. Découvrez les métiers de l’agence et ses projets.";

export const metadata: Metadata = {
  title: titre,
  description,
  alternates: { canonical: adresseAccueil },
  openGraph: { type: "website", url: adresseAccueil, siteName: identiteAgence.name, locale: "fr_FR", title: titre, description },
};

const siteWeb = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: adresseAccueil.origin,
  name: identiteAgence.name,
  alternateName: identiteAgence.alternateName,
  inLanguage: "fr",
  publisher: identiteAgence,
};

export default async function Accueil() {
  const [projet] = await projetsPublies();
  return (
    <>
      <Splash />
      <SiteNav current="/" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        <Hero />
        <Manifeste />
        <Atelier />
        <Expertises />
        <Projets fiche={{ titre: projet.titre, description: projet.description }} />
        <Demarche />
        <Parlons />
      </main>
      <PiedDePage />
      <GlassHighlight />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteWeb).replace(/</g, "\\u003c") }} />
    </>
  );
}
