import type { Metadata } from "next";
import Link from "next/link";
import { coordonnees } from "@/features/contenus/fusion";
import { lirePublications } from "@/features/contenus/publications";
import { DocumentPublic } from "@/features/informations/document";
import styles from "@/features/informations/document.module.css";

const titre = "Mentions légales";
const description = "Les informations d’identification de l’agence, les coordonnées de contact et les renseignements sur l’hébergement du site.";
export const metadata: Metadata = { title: titre + " · KAÏA", description, alternates: { canonical: "/mentions-legales" } };

export default async function MentionsLegales() {
  const coord = coordonnees(await lirePublications());
  return (
    <DocumentPublic titre={titre} description={description}>
      <section className={styles.registre}>
        <h2>Éditeur du site</h2>
        <dl>
          <div>
            <dt>Nom utilisé sur le site</dt>
            <dd>KAÏA</dd>
          </div>
          <div>
            <dt>Raison sociale et forme juridique</dt>
            <dd>À confirmer par KAÏA</dd>
          </div>
          <div>
            <dt>Adresse du siège social</dt>
            <dd>À confirmer par KAÏA</dd>
          </div>
          <div>
            <dt>Registre et numéro d’immatriculation</dt>
            <dd>À confirmer par KAÏA</dd>
          </div>
          <div>
            <dt>Responsable de la publication</dt>
            <dd>À confirmer par KAÏA</dd>
          </div>
          <div>
            <dt>Joindre l’agence</dt>
            <dd>
              <a href={"mailto:" + coord.courriel}>{coord.courriel}</a>
              <br />
              <a href={coord.telephone.lien}>{coord.telephone.affiche}</a> ({coord.paysPrincipal})
              <br />
              <a href={coord.autre.lien}>{coord.autre.affiche}</a> ({coord.autre.pays})
            </dd>
          </div>
        </dl>
      </section>
      <section className={styles.registre}>
        <h2>Hébergement</h2>
        <dl>
          <div>
            <dt>Nom de l’hébergeur</dt>
            <dd>À confirmer avant la mise en ligne</dd>
          </div>
          <div>
            <dt>Adresse et coordonnées</dt>
            <dd>À confirmer avant la mise en ligne</dd>
          </div>
        </dl>
      </section>
      <section className={styles.registre}>
        <h2>Textes et images</h2>
        <p>
          Pour demander à réutiliser un texte, une photographie ou un rendu présenté sur le site, <Link href="/contact">contactez l’agence</Link> en précisant
          le contenu concerné.
        </p>
      </section>
      <section className={styles.registre}>
        <h2>Données personnelles</h2>
        <p>
          La <Link href="/confidentialite">politique de confidentialité</Link> décrit le traitement des messages, des demandes de projet et des documents
          transmis à l’agence.
        </p>
      </section>
    </DocumentPublic>
  );
}
