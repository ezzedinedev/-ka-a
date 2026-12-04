import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/features/accueil/hero";
import { Splash } from "@/features/splash/splash";

export default function Accueil() {
  return (
    <>
      <Splash />
      <SiteHeader />
      <main id="contenu" tabIndex={-1} className="outline-none">
        <Hero />
      </main>
    </>
  );
}
