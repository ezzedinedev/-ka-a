import type { Metadata } from "next";
import { Comptes } from "@/features/espace/comptes";

export const metadata: Metadata = { title: "Comptes · KAÏA" };

export default function PageComptes() {
  return <Comptes />;
}
