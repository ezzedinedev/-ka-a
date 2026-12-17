"use client";

import Image from "next/image";
import Link from "next/link";
import esquisse from "../../../public/images/accueil/esquisse.jpg";
import structure from "../../../public/images/accueil/structure-beton.jpg";
import cour from "../../../public/images/agence/ouverture-ecole-abia-koumassi.jpg";
import { PRESENCE } from "@/features/agence/agence-data";
import { useEtapes, useExpertises, usePage } from "@/features/contenus/contexte";
import styles from "./manifeste.module.css";

/** Chaque ouverture conduit à une partie de la visite. Les chiffres sont ceux du contenu affiché. */
export function Manifeste() {
  const phrase = usePage("page-accueil").manifeste;
  const expertises = useExpertises();
  const etapes = useEtapes();
  const ouvertures = [
    { nombre: expertises.length, nom: "Expertises", detail: "De l’architecture à la formation", href: "/expertises", image: esquisse, cadrage: "45% 48%" },
    { nombre: etapes.length, nom: "Étapes", detail: "De l’étude au suivi du bâtiment", href: "#demarche-titre", image: structure, cadrage: "54% 48%" },
    { nombre: PRESENCE.length, nom: "Pays", detail: PRESENCE.map((p) => p.pays).join(" et "), href: "/agence#presence-titre", image: cour, cadrage: "38% 48%" },
  ];

  return (
    <section aria-labelledby="manifeste-titre" className={styles.section}>
      <h2 id="manifeste-titre" className={styles.phrase}>
        {phrase.split(/(\*\S+(?: \*\S+)*)/g).map((groupe, i) => (groupe.startsWith("*") ? <em key={i}>{groupe.replaceAll("*", "")}</em> : groupe))}
      </h2>
      <ul className={styles.portique}>
        {ouvertures.map(({ nom, nombre, detail, href, image, cadrage }) => (
          <li key={nom}>
            <Link href={href} className={styles.passage}>
              <span className={styles.ouverture}>
                <Image
                  alt=""
                  src={image}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 640px) 33vw, (min-width: 1600px) 490px, 30vw"
                  style={{ objectPosition: cadrage }}
                  fetchPriority="low"
                />
                <span className={styles.nombre}>{String(nombre).padStart(2, "0")}</span>
              </span>
              <span className={styles.legende}>
                <strong>{nom}</strong>
                <span className={styles.detail}>{detail}</span>
                <span className={styles.rond} aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" />
                  </svg>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
