import type { Frequence, LigneHistorique, Membre, Rappel, Tontine, Tour } from "./types";


const API = "http://localhost:3000/api";

async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${chemin}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.erreur || "Erreur");
  return data as T;
}

export const api = {
    tontine: (id: number) => requete<Tontine>(`/tontines/${id}`),
  rappels: (id: number) => requete<Rappel[]>(`/tontines/${id}/rappels`),
  historique: (id: number) => requete<LigneHistorique[]>(`/tontines/${id}/historique`),
  tontines: () => requete<Tontine[]>("/tontines"),
  creerTontine: (corps: {
    nom: string;
    montant: number;
    frequence: Frequence;
    dateDebut: string;
  }) => requete<Tontine>("/tontines", { method: "POST", body: JSON.stringify(corps) }),
  ajouterMembre: (id: number, corps: { nom: string; telephone: string }) =>
    requete<Membre>(`/tontines/${id}/membres`, { method: "POST", body: JSON.stringify(corps) }),
  genererTours: (id: number) =>
    requete<{ message: string }>(`/tontines/${id}/generer-tours`, { method: "POST" }),
  tours: (id: number) => requete<Tour[]>(`/tontines/${id}/tours`),
  payer: (id: number) => requete<unknown>(`/cotisations/${id}/payer`, { method: "PATCH" }),
};
