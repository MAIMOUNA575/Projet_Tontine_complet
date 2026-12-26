import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "./api";
import type { Frequence, Tontine } from "./types";
import { Link } from "react-router-dom";



export default function App() {
  const [tontines, setTontines] = useState<Tontine[]>([]);
  const [erreur, setErreur] = useState("");
  const [nom, setNom] = useState("");
  const [montant, setMontant] = useState("");
  const [frequence, setFrequence] = useState<Frequence>("MENSUEL");
  const [dateDebut, setDateDebut] = useState("");

  const charger = () =>
    api.tontines().then(setTontines).catch((e: Error) => setErreur(e.message));

  useEffect(() => {
    charger();
  }, []);

  const creer = async (e: FormEvent) => {
    e.preventDefault();
    setErreur("");
    try {
      await api.creerTontine({ nom, montant: Number(montant), frequence, dateDebut });
      setNom("");
      setMontant("");
      setDateDebut("");
      await charger();
    } catch (err) {
      setErreur((err as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-3xl font-bold text-emerald-700">Mes tontines</h1>
      {erreur && <p className="mb-3 text-red-600">{erreur}</p>}

      <form onSubmit={creer} className="mb-6 space-y-3 rounded-lg border p-4 shadow-sm">
        <h2 className="font-semibold">Nouvelle tontine</h2>
        <input
          className="w-full rounded border p-2"
          placeholder="Nom (ex : Tontine des amis)"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          required
        />
        <input
          className="w-full rounded border p-2"
          type="number"
          min="1"
          placeholder="Montant de la cotisation (FCFA)"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
          required
        />
        <select
          className="w-full rounded border p-2"
          value={frequence}
          onChange={(e) => setFrequence(e.target.value as Frequence)}
        >
          <option value="MENSUEL">Mensuelle</option>
          <option value="HEBDO">Hebdomadaire</option>
        </select>
        <input
          className="w-full rounded border p-2"
          type="date"
          value={dateDebut}
          onChange={(e) => setDateDebut(e.target.value)}
          required
        />
        <button className="rounded bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800">
          Créer la tontine
        </button>
      </form>

      <ul className="space-y-2">
        {tontines.map((t) => (
          <li key={t.id}>
            <Link
              to={`/tontines/${t.id}`}
              className="block rounded-lg border p-4 shadow-sm hover:bg-gray-50"
            >
              <p className="font-semibold">{t.nom}</p>
              <p className="text-sm text-gray-600">
                {t.montant} FCFA · {t.frequence} · {t.membres.length} membres
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
