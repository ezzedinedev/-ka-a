import { GlassHighlight } from "@/components/glass-highlight";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { SiteNav } from "@/components/site-nav/site-nav";
import { Demarche } from "@/features/accueil/demarche";
import { Expertises } from "@/features/accueil/expertises";
import { Hero } from "@/features/accueil/hero";
import { Manifeste } from "@/features/accueil/manifeste";
import { Parlons } from "@/features/accueil/parlons";
import { Projets } from "@/features/accueil/projets";
import { projetsPublies } from "@/features/contenus/publications";
import { Splash } from "@/features/splash/splash";

export default async function Accueil() {
  const [projet] = await projetsPublies();
  return (
    <>
      <Splash />
      <SiteNav current="/" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        <Hero />
        <Manifeste />
        <Expertises />
        <Projets fiche={{ titre: projet.titre, description: projet.description }} />
        <Demarche />
        <Parlons />
      </main>
      <PiedDePage />
      <GlassHighlight />
    </>
  );
}
