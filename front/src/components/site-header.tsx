import Image from "next/image";
import Link from "next/link";
import styles from "@/features/accueil/hero.module.css";

const LIENS = [
  { href: "/agence", label: "L’agence" },
  { href: "/projets", label: "Nos projets" },
  { href: "/espace-client", label: "Espace client" },
] as const;

/** En-tête du site public. Les pages liées restent à construire. */
export function SiteHeader() {
  return (
    <header className={`${styles.entete} absolute inset-x-0 top-0 z-10 bg-white`}>
      <div className="flex h-18 items-center justify-between gap-6 px-4 sm:px-10 md:px-14">
        <Link href="/" className="-my-2 inline-flex py-2" aria-label="KAÏA, accueil">
          <Image src="/marque/kaia-logo.svg" alt="" width={1293} height={1102} unoptimized className="h-12 w-auto" />
        </Link>
        <nav aria-label="Navigation principale" className="flex items-center gap-1 md:gap-2">
          {LIENS.map((lien) => (
            <Link
              key={lien.href}
              href={lien.href}
              className="hidden min-h-11 items-center px-3 text-[0.9375rem] text-encre underline-offset-[0.4em] decoration-kaia-vert decoration-2 hover:underline md:inline-flex"
            >
              {lien.label}
            </Link>
          ))}
          <Link
            href="/parlons-de-votre-projet"
            className="ml-2 inline-flex min-h-11 items-center bg-kaia-bleu px-4 text-[0.875rem] font-medium text-white transition-colors duration-200 hover:bg-kaia-bleu-nuit md:px-5 md:text-[0.9375rem]"
          >
            Parlons de votre projet
          </Link>
        </nav>
      </div>
    </header>
  );
}
