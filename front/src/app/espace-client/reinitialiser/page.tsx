import { EcranAcces, metadonneesAcces } from "@/features/session/ecran-acces";

export const metadata = metadonneesAcces("reinitialisation");

export default function Page() {
  return <EcranAcces etape="reinitialisation" />;
}
