import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CoqueEspace } from "@/features/espace/coque";

export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function LayoutAdministration({ children }: { children: ReactNode }) {
  return <CoqueEspace acces="interne">{children}</CoqueEspace>;
}
