export type Frequence = "HEBDO" | "MENSUEL";

export interface Membre {
  id: number;
  nom: string;
  telephone: string;
  tontineId: number;
}

export interface Tontine {
  id: number;
  nom: string;
  montant: number;
  frequence: Frequence;
  dateDebut: string;
  membres: Membre[];
}

export interface Cotisation {
  id: number;
  membreId: number;
  tourId: number;
  payeeLe: string | null;
  membre: Membre;
}

export interface Tour {
  id: number;
  numero: number;
  date: string;
  beneficiaire: Membre;
  cotisations: Cotisation[];
}

export interface Rappel {
  id: number;
  enRetard: boolean;
  membre: Membre;
  tour: { numero: number; date: string; beneficiaire: Membre };
}

export interface LigneHistorique {
  membreId: number;
  nom: string;
  payees: number;
  total: number;
  totalPaye: number;
  retards: number;
  aRecu: boolean;
}