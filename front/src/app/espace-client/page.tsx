import { EcranAcces, metadonneesAcces } from "@/features/session/ecran-acces";

export const metadata = metadonneesAcces("connexion");

export default function Page() {
  return <EcranAcces etape="connexion" />;
}
