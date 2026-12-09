import { EcranAcces, metadonneesAcces } from "@/features/session/ecran-acces";

export const metadata = metadonneesAcces("oubli");

export default function Page() {
  return <EcranAcces etape="oubli" />;
}
