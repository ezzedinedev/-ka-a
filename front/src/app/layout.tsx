import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Aimant } from "@/components/aimant/aimant";
import { Curseur } from "@/components/curseur/curseur";
import { Defilement } from "@/components/defilement/defilement";
import { GlassFilter } from "@/components/glass";
import { adresseAccueil } from "@/features/agence/identite-site";
import { FournisseurContenus } from "@/features/contenus/contexte";
import { lirePublications } from "@/features/contenus/publications";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // Adresse publique du site, pour les liens canoniques et les images de partage (domaine à confirmer par KAÏA).
  metadataBase: adresseAccueil,
  title: "KAÏA · Architecture et développement immobilier à Abidjan",
  description:
    "De la conception architecturale à la réalisation, KAÏA accompagne particuliers, entreprises et institutions dans leurs projets de construction.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

/**
 * La réfraction du verre (backdrop-filter avec un filtre SVG) n'existe que dans les navigateurs Chromium.
 * Ailleurs, le verre reste dépoli : on ne l'active donc que là où il fonctionne.
 */
const GLASS_SCRIPT = `try{if(navigator.userAgentData&&!matchMedia("(prefers-reduced-transparency: reduce)").matches)document.documentElement.setAttribute("data-verre","refraction")}catch(e){}`;

/** Secours des apparitions : si le révélateur ne s'est pas monté en trois secondes, tout s'affiche. */
const REVELE_SCRIPT = `setTimeout(function(){var r=document.documentElement;if(!r.hasAttribute("data-revele-pret"))r.setAttribute("data-revele-secours","")},3000)`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Les textes publiés depuis le tableau de bord, pour les composants du navigateur (features/contenus).
  const publications = await lirePublications();
  return (
    // suppressHydrationWarning : les scripts en ligne posent data-verre et data-splash sur <html> avant l'hydratation.
    <html lang="fr" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: GLASS_SCRIPT + ";" + REVELE_SCRIPT }} />
      </head>
      <body className="bg-white">
        <GlassFilter />
        <div className="avancee-page" aria-hidden="true" />
        <Aimant />
        <Curseur />
        <Defilement />
        <FournisseurContenus publications={publications}>{children}</FournisseurContenus>
      </body>
    </html>
  );
}
