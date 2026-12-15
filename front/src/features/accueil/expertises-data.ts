import type { StaticImageData } from "next/image";
import architecture from "../../../public/images/expertises/architecture.jpg";
import genieCivil from "../../../public/images/expertises/genie-civil.jpg";
import management from "../../../public/images/expertises/management.jpg";
import urbanisme from "../../../public/images/expertises/urbanisme.jpg";
import patrimoine from "../../../public/images/expertises/patrimoine.jpg";
import recherche from "../../../public/images/expertises/recherche.jpg";
import digital from "../../../public/images/expertises/digital.jpg";
import formation from "../../../public/images/expertises/formation.jpg";

export type Expertise = {
  slug: string;
  /** Intitulé officiel communiqué par KAÏA (cahier des charges §4). */
  titre: string;
  titreRecherche: string;
  /** Nom court, écrit sur la lame fermée. */
  court: string;
  /** Description du cahier des charges : proposition éditoriale, à faire approuver par KAÏA. */
  description: string;
  /** Ce que couvre la prestation : découpage de la description du cahier des charges (§4), rien de plus. */
  domaines: readonly string[];
  /** Étape de la démarche (demarche-data) où la prestation intervient, s'il y en a une. */
  etapes?: readonly number[];
  image: StaticImageData;
  alt: string;
  /** Cadrage de la photo dans la lame (object-position). */
  position: string;
  synthese?: boolean;
};

/**
 * Les huit prestations officielles, dans l'ordre du catalogue.
 * Images : rendu fourni par KAÏA pour l'architecture, photos Pexels pour les autres
 * (sources dans docs/sources-photos.md), à remplacer par celles de KAÏA dès qu'elles existent.
 */
export const EXPERTISES: readonly Expertise[] = [
  {
    slug: "architecture",
    titre: "Architecture",
    titreRecherche: "Architecture et conception de bâtiments",
    court: "Architecture",
    description:
      "KAÏA conçoit votre bâtiment, de la première esquisse aux plans. Vos usages, le terrain et les contraintes environnementales guident les choix de conception.",
    domaines: [
      "Conception de bâtiments et d’espaces",
      "Adaptation aux usages et au contexte",
      "Prise en compte des exigences environnementales",
      "Études et esquisses",
      "Avant-projets et plans",
      "Visualisations",
    ],
    etapes: [1],
    image: architecture,
    alt: "Image de synthèse : villa contemporaine aux façades ocre et beige, brise-soleil ajourés et palmiers.",
    position: "38% 55%",
    synthese: true,
  },
  {
    slug: "etude-genie-civil",
    titre: "Étude génie civil",
    titreRecherche: "Études de génie civil et dimensionnement des structures",
    court: "Génie civil",
    description: "KAÏA étudie les contraintes de votre ouvrage, dimensionne sa structure et coordonne les études techniques du projet.",
    domaines: [
      "Études techniques des ouvrages et infrastructures",
      "Analyse des contraintes",
      "Principes structurels",
      "Études de dimensionnement",
      "Coordination technique",
    ],
    etapes: [0],
    image: genieCivil,
    alt: "Grue à tour au-dessus d’une structure en béton en cours de construction.",
    position: "50% 40%",
  },
  {
    slug: "management-projets-construction",
    titre: "Management et gestion des projets de construction",
    titreRecherche: "Gestion de projets de construction et suivi de chantier",
    court: "Gestion de projets",
    description:
      "KAÏA planifie les travaux, coordonne les intervenants et suit l’avancement du chantier. L’agence vous assiste aussi lors de la réception des travaux.",
    domaines: [
      "Organisation et planification",
      "Coordination des intervenants",
      "Suivi technique des travaux",
      "Contrôle des objectifs",
      "Assistance à la réception",
    ],
    etapes: [2, 3],
    image: management,
    alt: "Ingénieure en casque blanc consultant un plan sur un terrain.",
    position: "50% 30%",
  },
  {
    slug: "urbanisme-amenagement-territorial",
    titre: "Urbanisme, étude d’aménagement et de développement territorial",
    titreRecherche: "Urbanisme et études d’aménagement du territoire",
    court: "Urbanisme",
    description:
      "Vous préparez un projet d’aménagement ? KAÏA étudie le territoire et ses usages pour vous aider à définir les espaces et les équipements à prévoir.",
    domaines: ["Analyse des territoires", "Planification spatiale", "Études urbaines", "Programmation", "Aménagement durable des espaces et des équipements"],
    etapes: [0],
    image: urbanisme,
    alt: "Vue aérienne d’échangeurs routiers au cœur d’une grande ville.",
    position: "50% 55%",
  },
  {
    slug: "gestion-patrimoine",
    titre: "Gestion de patrimoine",
    titreRecherche: "Gestion et entretien du patrimoine immobilier",
    court: "Patrimoine",
    description: "KAÏA vous aide à connaître l’état de vos bâtiments et à définir les priorités d’entretien pour préserver votre patrimoine immobilier.",
    domaines: ["Connaissance du patrimoine bâti et immobilier", "Entretien", "Préservation", "Valorisation"],
    etapes: [4],
    image: patrimoine,
    alt: "Deux techniciennes en casque examinant un mur ouvert lors d’un diagnostic.",
    position: "40% 35%",
  },
  {
    slug: "recherche-innovation-developpement",
    titre: "Recherche, innovation et développement",
    titreRecherche: "Recherche appliquée aux matériaux et méthodes de construction",
    court: "Recherche et innovation",
    description:
      "Un matériau ou une méthode de construction mérite d’être étudié pour votre projet ? KAÏA mène des études exploratoires et expérimente des solutions adaptées à votre question.",
    domaines: ["Études exploratoires", "Recherche appliquée", "Expérimentation de méthodes et de matériaux", "Solutions pour l’innovation et la durabilité"],
    image: recherche,
    alt: "Architecte assemblant une maquette d’aménagement à la pince.",
    position: "55% 45%",
  },
  {
    slug: "solutions-digitales",
    titre: "Étude et création de solution digitale",
    titreRecherche: "Conception d’outils numériques pour les professionnels",
    court: "Solutions digitales",
    description: "KAÏA étudie la façon dont votre équipe travaille, conçoit un outil numérique adapté à ses besoins et vous accompagne dans sa mise en œuvre.",
    domaines: ["Analyse des besoins numériques", "Conception de solutions adaptées aux métiers", "Accompagnement de la mise en œuvre"],
    image: digital,
    alt: "Plans de façade affichés sur l’écran d’un poste de conception.",
    position: "62% 50%",
  },
  {
    slug: "formation-expertise-conseil",
    titre: "Formation, expertise et conseil professionnel",
    titreRecherche: "Formation et conseil technique pour les professionnels de la construction",
    court: "Formation et conseil",
    description:
      "Vous souhaitez former une équipe ou obtenir un avis technique sur un projet ? KAÏA propose des formations, des missions d’expertise et du conseil dans ses domaines d’intervention.",
    domaines: ["Renforcement des compétences", "Accompagnement technique", "Missions d’expertise", "Conseil professionnel"],
    image: formation,
    alt: "Deux professionnels échangeant devant un projet de maison en 3D sur un ordinateur portable.",
    position: "55% 50%",
  },
];

export function trouverExpertise(slug: string) {
  return EXPERTISES.find((e) => e.slug === slug);
}
