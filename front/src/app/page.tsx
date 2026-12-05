import { GlassHighlight } from "@/components/glass-highlight";
import { SiteNav } from "@/components/site-nav/site-nav";
import { Demarche } from "@/features/accueil/demarche";
import { Expertises } from "@/features/accueil/expertises";
import { Hero } from "@/features/accueil/hero";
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
      </main>
      <GlassHighlight />
    </>
  );
}
