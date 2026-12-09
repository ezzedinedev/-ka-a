import type { Metadata } from "next";
import { TableauDeBord } from "@/features/espace/tableau-de-bord";

export const metadata: Metadata = { title: "Tableau de bord · KAÏA" };

export default function PageTableauDeBord() {
  return <TableauDeBord />;
}
