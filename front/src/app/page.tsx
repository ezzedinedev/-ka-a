import { GlassHighlight } from "@/components/glass-highlight";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { SiteNav } from "@/components/site-nav/site-nav";
import { Demarche } from "@/features/accueil/demarche";
import { Expertises } from "@/features/accueil/expertises";
import { Hero } from "@/features/accueil/hero";
import { Parlons } from "@/features/accueil/parlons";
import { Projets } from "@/features/accueil/projets";
import { Splash } from "@/features/splash/splash";

export default function Accueil() {
  return (
    <>
      <Splash />
      <SiteNav current="/" />
      <main id="contenu" tabIndex={-1} className="outline-none">
        <Hero />
        <Expertises />
        <Projets />
        <Demarche />
        <Parlons />
      </main>
      <PiedDePage />
      <GlassHighlight />
    </>
  );
}
