import type { ReactNode } from "react";
import { Passage } from "@/components/passage/passage";

/* Le gabarit se remonte à chaque page de premier niveau : c'est lui qui porte le passage entre pages. */
export default function Gabarit({ children }: { children: ReactNode }) {
  return <Passage>{children}</Passage>;
}
