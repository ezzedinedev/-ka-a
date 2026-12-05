/*
 * Icônes de contact. Téléphone et courriel : tracés Lucide (licence ISC), en trait fin.
 * WhatsApp : le vrai logo, en ses couleurs (gilbarbara/logos, CC0), servi depuis public/icones.
 * Jamais d'imitation dessinée d'une marque.
 */

type Props = { className?: string };

const trait = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function IconeTelephone({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" {...trait}>
      <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233a14 14 0 0 0 6.392 6.384" />
    </svg>
  );
}

export function IconeCourriel({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" {...trait}>
      <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
      <rect width="20" height="16" x="2" y="4" rx="2" />
    </svg>
  );
}

export function IconeWhatsApp({ className }: Props) {
  // eslint-disable-next-line @next/next/no-img-element -- logo vectoriel de la marque, affiché tel quel
  return <img className={className} src="/icones/whatsapp.svg" alt="" width={20} height={20} />;
}
