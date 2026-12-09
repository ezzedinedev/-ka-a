export type Lot = { id?: number; nom: string; poids: number; avancement: number };
export type Tache = { id?: number; nom: string; debut: string | null; fin: string | null; avancement: number };
export type Visite = { id?: number; date: string; effectif: number; compte_rendu: string };
export type Document = { id: number; nom: string; lien: string; depose_le?: string };
export type Observation = { id: number; texte: string; auteur?: string | null; date: string };

/** La photographie figée par la direction : la seule chose que voient les membres. */
export type Publication = {
  nom: string;
  publie_le: string;
  avancement: number;
  lots: Lot[];
  taches: Tache[];
  visites: Visite[];
  documents: Document[];
};

export type ChantierInterne = {
  id: number;
  nom: string;
  modifie_le: string;
  changements_non_publies: boolean;
  publication: Publication | null;
  membres: number[];
  lots: Lot[];
  taches: Tache[];
  visites: Visite[];
  documents: Document[];
  observations: Observation[];
};

export type ChantierPortail = {
  id: number;
  nom: string;
  publication: Publication | null;
  mes_observations: Observation[];
};

export type CompteExterne = { id: number; name: string; email: string; role: "client" | "entreprise" };

export const origineApi = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ?? "";
