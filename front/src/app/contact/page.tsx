import type { Metadata } from "next";
import { IconeCourriel, IconeTelephone, IconeWhatsApp } from "@/components/icones/icones";
import type { CSSProperties } from "react";
import { Batiment } from "@/components/pied-de-page/batiment";
import { PiedDePage } from "@/components/pied-de-page/pied-de-page";
import { Mots } from "@/components/revelation/mots";
import { Revelation } from "@/components/revelation/revelation";
import { SiteNav } from "@/components/site-nav/site-nav";
import { coordonnees, page } from "@/features/contenus/fusion";
import { lirePublications } from "@/features/contenus/publications";
import { Copier } from "@/features/contact/copier";
import { FormulaireMessage } from "@/features/contact/message";
import { PRESTATIONS } from "@/features/demande/options";
import styles from "@/features/contact/contact.module.css";
import { adresseAccueil, identiteAgence } from "@/features/agence/identite-site";

export const metadata: Metadata = {
  title: "Contacter KAÏA · Côte d’Ivoire et Burkina Faso",
  description: "Appelez, écrivez ou envoyez un message à KAÏA, présente en Côte d’Ivoire et au Burkina Faso.",
  alternates: { canonical: "/contact" },
};

/*
 * Page Contact (cahier des charges §3.2 : coordonnées, localisation, formulaire et liens sociaux).
 * Ni adresse de bureau, ni carte, ni réseaux sociaux : KAÏA ne les a pas encore communiqués, et le
 * cahier interdit de publier un contenu non vérifié. Ils viendront ici quand ils seront connus.
 */

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function Contact() {
  const publications = await lirePublications();
  const coord = coordonnees(publications);
  const textes = page(publications, "page-contact");
  // La page de contact et les moyens réels de joindre l'agence, pour les moteurs de recherche.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: new URL("/contact", adresseAccueil).href,
    mainEntity: {
      ...identiteAgence,
      email: coord.courriel,
      areaServed: [
        { "@type": "Country", name: "Côte d’Ivoire" },
        { "@type": "Country", name: "Burkina Faso" },
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: coord.telephone.lien.replace("tel:", ""),
          email: coord.courriel,
          areaServed: coord.paysPrincipal,
          availableLanguage: "fr",
        },
        {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: coord.autre.lien.replace("tel:", ""),
          email: coord.courriel,
          areaServed: coord.autre.pays,
          availableLanguage: "fr",
        },
      ],
    },
  };
  return (
    <>
      <SiteNav current="/contact" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* ---------- Les trois lignes directes ---------- */}
        <section aria-labelledby="contact-titre" className={styles.hero}>
          <div className={styles.tete}>
            <h1 id="contact-titre" className={styles.titre}>
              <Mots texte="Contact" delai={80} />
            </h1>
            <p className={styles.chapeau}>{textes.chapeau}</p>
            <nav className={styles.raccourcis} aria-label="Choisir un formulaire">
              <a href="#message-titre">Laisser un message</a>
              <a href="#projet-titre">Présenter un projet</a>
            </nav>
          </div>

          <ul className={styles.lignes}>
            <li className={styles.ligne}>
              <a href={coord.telephone.lien} className={styles.ligneLien}>
                <span className={styles.ligneIcone}>
                  <IconeTelephone />
                </span>
                <span className={styles.ligneTexte}>
                  <span className={styles.ligneNom}>Appeler · {coord.paysPrincipal}</span>
                  <span className={styles.ligneValeur}>{coord.telephone.affiche}</span>
                </span>
              </a>
              <Copier valeur={coord.telephone.affiche.replace(/\s/g, "")} nom="le numéro" />
            </li>
            <li className={styles.ligne}>
              <a href={coord.autre.lien} className={styles.ligneLien}>
                <span className={styles.ligneIcone}>
                  <IconeTelephone />
                </span>
                <span className={styles.ligneTexte}>
                  <span className={styles.ligneNom}>Appeler · {coord.autre.pays}</span>
                  <span className={styles.ligneValeur}>{coord.autre.affiche}</span>
                </span>
              </a>
              <Copier valeur={coord.autre.affiche.replace(/\s/g, "")} nom="le numéro" />
            </li>
            <li className={styles.ligne}>
              <a href={`mailto:${coord.courriel}`} className={styles.ligneLien}>
                <span className={styles.ligneIcone}>
                  <IconeCourriel />
                </span>
                <span className={styles.ligneTexte}>
                  <span className={styles.ligneNom}>Écrire</span>
                  <span className={`${styles.ligneValeur} ${styles.ligneCourriel}`}>
                    {/* Privilégier une coupure après « @ » sur les écrans étroits. */}
                    {coord.courriel.split("@")[0]}@<wbr />
                    {coord.courriel.split("@")[1]}
                  </span>
                </span>
              </a>
              <Copier valeur={coord.courriel} nom="l’adresse e-mail" />
            </li>
            {[
              { lien: coord.whatsapp, pays: coord.paysPrincipal },
              { lien: coord.autre.whatsapp, pays: coord.autre.pays },
            ].map((w) => (
              <li key={w.lien} className={styles.ligne}>
                <a href={w.lien} target="_blank" rel="noopener noreferrer" className={styles.ligneLien}>
                  <span className={`${styles.ligneIcone} ${styles.ligneIconeMarque}`}>
                    <IconeWhatsApp />
                  </span>
                  <span className={styles.ligneTexte}>
                    <span className={styles.ligneNom}>Discuter · {w.pays}</span>
                    <span className={styles.ligneValeur}>
                      WhatsApp<span className="sr-only"> (nouvel onglet)</span>
                    </span>
                  </span>
                  <span className={styles.ligneFleche} aria-hidden="true">
                    <Fleche />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Message ---------- */}
        <section aria-labelledby="message-titre" className={styles.message}>
          <div className={styles.messageTete}>
            <div data-revele="monte">
              <h2 id="message-titre" tabIndex={-1} className={styles.sectionTitre}>
                Laissez-nous un message
              </h2>
              <p className={styles.sectionTexte}>{textes.messageTexte}</p>
            </div>
            <form action="/parlons-de-votre-projet" method="get" className={styles.projet} aria-labelledby="projet-titre" data-revele="monte">
              <span className={styles.projetTexte}>
                <span id="projet-titre" tabIndex={-1} className={styles.projetTitre}>
                  {textes.projetTitre}
                </span>
                <span className={styles.projetSous}>{textes.projetTexte}</span>
              </span>
              <Batiment avance={100} className={styles.projetDessin} />
              <label className={styles.prestation}>
                Prestation souhaitée
                <select name="prestation" defaultValue="">
                  <option value="">À préciser plus tard</option>
                  {PRESTATIONS.map(({ id, texte }) => (
                    <option key={id} value={id}>
                      {texte.charAt(0).toUpperCase() + texte.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className={styles.projetAction}>
                Présenter mon projet
                <span className={styles.projetPastille}>
                  <Fleche />
                </span>
              </button>
            </form>
          </div>

          <div className={styles.messageCorps} data-revele="monte" style={{ "--d": "140ms" } as CSSProperties}>
            <FormulaireMessage />
          </div>
        </section>

        {/* ---------- Où nous joindre (KAÏA intervient partout) ---------- */}
        <section aria-labelledby="pays-titre" className={styles.pays}>
          <div data-revele="monte">
            <h2 id="pays-titre" className={styles.sectionTitre}>
              Nous intervenons partout
            </h2>
            <p className={styles.sectionTexte}>Présente en Côte d’Ivoire et au Burkina Faso, KAÏA prend aussi en charge des projets dans d’autres pays.</p>
          </div>
          <ul className={styles.paysListe} aria-label="KAÏA est présente en">
            <li data-revele="monte">Côte d’Ivoire</li>
            <li data-revele="monte" style={{ "--d": "120ms" } as CSSProperties}>
              Burkina Faso
            </li>
          </ul>
        </section>
      </main>
      <PiedDePage />
      <Revelation key="/contact" />
    </>
  );
}
