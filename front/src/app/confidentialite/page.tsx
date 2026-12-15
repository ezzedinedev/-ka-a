import type { Metadata } from "next";
import { coordonnees } from "@/features/contenus/fusion";
import { lirePublications } from "@/features/contenus/publications";
import { DocumentPublic } from "@/features/informations/document";
import styles from "@/features/informations/document.module.css";

const titre = "Confidentialité";
const description = "Ce que vous transmettez à KAÏA, ce qui reste dans votre navigateur et comment nous joindre au sujet de vos données.";
export const metadata: Metadata = { title: titre + " · KAÏA", description, alternates: { canonical: "/confidentialite" } };
const rubriques = [
  { id: "formulaires", titre: "Les deux formulaires" },
  { id: "destinataires", titre: "Qui reçoit votre envoi ?" },
  { id: "conservation", titre: "Durées de conservation" },
  { id: "droits", titre: "Vos droits et votre contact" },
] as const;

export default async function Confidentialite() {
  const coord = coordonnees(await lirePublications());
  return (
    <DocumentPublic titre={titre} description={description} confidentialite>
      <div className={styles.lecture}>
        <nav className={styles.sommaire} aria-label="Sommaire de la confidentialité">
          <h2>Sur cette page</h2>
          {rubriques.map((r) => (
            <a key={r.id} href={"#" + r.id}>
              {r.titre}
            </a>
          ))}
        </nav>
        <div className={styles.corps}>
          <section id={rubriques[0].id}>
            <h2>{rubriques[0].titre}</h2>
            <h3>Écrire à l’agence</h3>
            <p>
              Pour vous répondre, KAÏA reçoit votre nom, votre adresse e-mail, l’objet et le texte de votre message. Vous pouvez aussi laisser un numéro de
              téléphone.
            </p>
            <h3>Parler de votre projet</h3>
            <p>
              Pour étudier votre demande et vous recontacter, KAÏA reçoit votre profil, la prestation souhaitée, le pays du projet, la description de votre
              besoin, votre nom, votre téléphone et votre adresse e-mail.
            </p>
            <p>
              Vous pouvez préciser votre organisation, le type de projet, la ville, la surface, le délai, le budget et l’état d’avancement. Vous pouvez
              également indiquer comment et quand vous joindre, et transmettre des documents.
            </p>
            <p>
              Pour les deux formulaires, votre accord est nécessaire à l’envoi. Le site enregistre sa date, attribue une référence et conserve une empreinte de
              l’adresse IP avec votre envoi pour repérer les soumissions répétées.
            </p>
          </section>
          <section id={rubriques[1].id}>
            <h2>{rubriques[1].titre}</h2>
            <p>
              Votre envoi est enregistré pour être traité par KAÏA. Une notification par e-mail est prévue pour l’agence. Si vous joignez des documents, le site
              conserve les fichiers, leur nom, leur format et leur taille dans le dossier de votre demande. L’agence y accède par des liens privés à durée
              limitée.
            </p>
            <p>Les prestataires d’hébergement et de messagerie, les lieux de traitement et les éventuels transferts restent à confirmer par KAÏA.</p>
            <h3>Si l’envoi échoue</h3>
            <p>
              Si vous choisissez le lien de secours par e-mail, votre application de messagerie ouvre un récapitulatif à adresser à KAÏA. Si vous choisissez
              WhatsApp, le service reçoit le texte prérempli et les coordonnées qu’il contient dès l’ouverture du lien, avant même que vous confirmiez l’envoi à
              l’agence. Ces liens ne transmettent pas vos pièces jointes.
            </p>
          </section>
          <section id={rubriques[2].id}>
            <h2>{rubriques[2].titre}</h2>
            <h3>Dans votre navigateur</h3>
            <p>
              Le formulaire de projet mémorise un brouillon sur votre appareil. Il peut être repris pendant sept jours après sa dernière sauvegarde. Passé ce
              délai, il est effacé à la prochaine ouverture du formulaire. Un envoi réussi efface également le brouillon. Les pièces jointes et votre accord ne
              sont pas repris.
            </p>
            <p>
              Le profil que vous choisissez sert à préremplir votre prochaine demande. L’accueil mémorise séparément votre passage pour adapter son animation.
              Vous pouvez effacer ces préférences et le brouillon dans les réglages de votre navigateur, en supprimant les données de ce site.
            </p>
            <h3>Après votre envoi</h3>
            <p>
              Les durées de conservation des messages, demandes de projet, pièces jointes, notifications et empreintes techniques restent à valider par KAÏA.
              L’expiration d’un lien de téléchargement ne supprime pas le document.
            </p>
          </section>
          <section id={rubriques[3].id}>
            <h2>{rubriques[3].titre}</h2>
            <p>
              Vous pouvez demander à consulter les données qui vous concernent, à les faire rectifier ou, selon votre situation, à les faire supprimer ou à vous
              opposer à leur traitement. Si vous avez une référence de message ou de demande, indiquez-la pour aider l’agence à retrouver votre envoi.
            </p>
            <p>
              Écrivez à <a href={"mailto:" + coord.courriel}>{coord.courriel}</a>. L’identité du responsable du traitement et ses coordonnées dédiées restent à
              confirmer.
            </p>
            <p>
              Pour vous informer sur vos droits :{" "}
              <a href="https://www.autoritedeprotection.ci/droits-des-personnes-concernees/">Autorité de protection en Côte d’Ivoire</a> et{" "}
              <a href="https://cil.bf/">Commission de l’informatique et des libertés au Burkina Faso</a>.
            </p>
          </section>
        </div>
      </div>
    </DocumentPublic>
  );
}
