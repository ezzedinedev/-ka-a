import type { Metadata } from "next";
import { catalogue } from "@/features/contenus/catalogue";
import { Editeur } from "@/features/contenus/editeur";
import { EnteteEcran } from "@/features/espace/ecran";

export const metadata: Metadata = { title: "Contenus du site · KAÏA" };

export default function PageContenus() {
  return (
    <>
      <EnteteEcran titre="Contenus du site">
        Les textes des projets et de la page Agence. L’administration rédige un brouillon ; la direction le relit et le met en ligne.
      </EnteteEcran>
      <Editeur catalogue={catalogue} />
    </>
  );
}
