/**
 * Coordonnées de KAÏA. Numéros donnés le 17/12/2026 : le Burkina Faso d'abord, puis la Côte d'Ivoire,
 * tous deux joignables sur WhatsApp. Les adresses des réseaux sociaux ne sont pas connues : rien n'est lié.
 */
export const COORDONNEES = {
  slogan: "Nous construisons pour que la vie soit agréable.",
  telephone: { affiche: "+226 75 54 78 38", lien: "tel:+22675547838" },
  whatsapp: "https://wa.me/22675547838",
  /** Le second numéro, ivoirien, lui aussi sur WhatsApp. */
  autre: {
    pays: "Côte d’Ivoire",
    affiche: "+225 07 69 94 94 94",
    lien: "tel:+2250769949494",
    whatsapp: "https://wa.me/2250769949494",
  },
  paysPrincipal: "Burkina Faso",
  courriel: "info@kaiadeveloppement.com",
  pays: "Côte d’Ivoire et Burkina Faso",
} as const;
