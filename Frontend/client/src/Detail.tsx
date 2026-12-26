import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "./api";
import type { LigneHistorique, Rappel, Tontine, Tour } from "./types";

export default function Detail() {
  const { id } = useParams();
  const tontineId = Number(id);

  const [tontine, setTontine] = useState<Tontine | null>(null);
  const [tours, setTours] = useState<Tour[]>([]);
  const [rappels, setRappels] = useState<Rappel[]>([]);
  const [historique, setHistorique] = useState<LigneHistorique[]>([]);
  const [erreur, setErreur] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");

  const charger = async () => {
    try {
      setTontine(await api.tontine(tontineId));
      const lesTours = await api.tours(tontineId);
      setTours(lesTours);
      if (lesTours.length > 0) {
        setRappels(await api.rappels(tontineId));
        setHistorique(await api.historique(tontineId));
      }
    } catch (e) {
      setErreur((e as Error).message);
    }
  };

  useEffect(() => {
    charger();
  }, [tontineId]);

  const ajouterMembre = async (e: FormEvent) => {
    e.preventDefault();
    setErreur("");
    try {
      await api.ajouterMembre(tontineId, { nom, telephone });
      setNom("");
      setTelephone("");
      await charger();
    } catch (err) {
      setErreur((err as Error).message);
    }
  };

  const generer = async () => {
    setErreur("");
    try {
      await api.genererTours(tontineId);
      await charger();
    } catch (err) {
      setErreur((err as Error).message);
    }
  };

  const payer = async (cotisationId: number) => {
    try {
      await api.payer(cotisationId);
      await charger();
    } catch (err) {
      setErreur((err as Error).message);
    }
  };

  if (!tontine) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        {erreur ? <p className="text-red-600">{erreur}</p> : <p>Chargement...</p>}
      </div>
    );
  }

  const cagnotte = tontine.montant * tontine.membres.length;

  const lienWhatsApp = (r: Rappel) => {
    let num = r.membre.telephone.replace(/\D/g, "");
    if (!num.startsWith("225")) num = "225" + num;
    const texte = `Bonjour ${r.membre.nom}, rappel : ta cotisation de ${tontine.montant} FCFA pour le tour ${r.tour.numero} (${new Date(r.tour.date).toLocaleDateString("fr-FR")}) de « ${tontine.nom} » n'est pas encore enregistrée. Merci !`;
    return `https://wa.me/${num}?text=${encodeURIComponent(texte)}`;
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <Link to="/" className="text-sm text-emerald-700 hover:underline">
        ← Retour
      </Link>
      <h1 className="mb-1 mt-2 text-3xl font-bold text-emerald-700">{tontine.nom}</h1>
      <p className="mb-4 text-gray-600">
        {tontine.montant} FCFA · {tontine.frequence === "HEBDO" ? "Hebdomadaire" : "Mensuelle"}
        {tontine.membres.length > 0 && ` · Cagnotte par tour : ${cagnotte} FCFA`}
      </p>
      {erreur && <p className="mb-3 text-red-600">{erreur}</p>}

      <section className="mb-6 rounded-lg border p-4 shadow-sm">
        <h2 className="mb-2 font-semibold">Membres ({tontine.membres.length})</h2>
        <ul className="mb-3 space-y-1">
          {tontine.membres.map((m) => (
            <li key={m.id} className="text-sm">
              {m.nom} <span className="text-gray-500">· {m.telephone}</span>
            </li>
          ))}
        </ul>
        {tours.length === 0 && (
          <form onSubmit={ajouterMembre} className="flex flex-wrap gap-2">
            <input
              className="flex-1 rounded border p-2"
              placeholder="Nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
            <input
              className="flex-1 rounded border p-2"
              placeholder="Téléphone"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              required
            />
            <button className="rounded bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800">
              Ajouter
            </button>
          </form>
        )}
      </section>

      {tours.length === 0 ? (
        <button
          onClick={generer}
          disabled={tontine.membres.length < 2}
          className="rounded bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800 disabled:bg-gray-300"
        >
          Générer les tours
        </button>
      ) : (
        <>
          {rappels.length > 0 && (
            <section className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4">
              <h2 className="mb-2 font-semibold text-amber-800">À relancer ({rappels.length})</h2>
              <ul className="space-y-1">
                {rappels.map((r) => (
                  <li key={r.id} className="flex items-center justify-between text-sm">
                    <span>
                      {r.membre.nom} · tour {r.tour.numero}
                      {r.enRetard && (
                        <span className="ml-2 font-semibold text-red-600">en retard</span>
                      )}
                    </span>
                    <a
                      href={lienWhatsApp(r)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded bg-green-600 px-2 py-1 text-white hover:bg-green-700"
                    >
                      WhatsApp
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mb-6 rounded-lg border p-4 shadow-sm">
            <h2 className="mb-2 font-semibold">Historique</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th>Membre</th>
                  <th>Payé</th>
                  <th>Total versé</th>
                  <th>Retards</th>
                </tr>
              </thead>
              <tbody>
                {historique.map((h) => (
                  <tr key={h.membreId} className="border-t">
                    <td className="py-1">
                      {h.nom}
                      {h.aRecu && " ✓ reçu"}
                    </td>
                    <td>
                      {h.payees}/{h.total}
                    </td>
                    <td>{h.totalPaye} FCFA</td>
                    <td className={h.retards > 0 ? "font-semibold text-red-600" : ""}>
                      {h.retards}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Calendrier des tours</h2>
            {tours.map((t) => (
              <div key={t.id} className="rounded-lg border p-4 shadow-sm">
                <p className="font-semibold">
                  Tour {t.numero} · {new Date(t.date).toLocaleDateString("fr-FR")}
                </p>
                <p className="mb-2 text-sm text-emerald-700">
                  Bénéficiaire : {t.beneficiaire.nom}
                </p>
                <ul className="space-y-1">
                  {t.cotisations.map((c) => (
                    <li key={c.id} className="flex items-center justify-between text-sm">
                      <span>{c.membre.nom}</span>
                      {c.payeeLe ? (
                        <span className="text-emerald-700">
                          Payé le {new Date(c.payeeLe).toLocaleDateString("fr-FR")}
                        </span>
                      ) : (
                        <button
                          onClick={() => payer(c.id)}
                          className="rounded border px-2 py-1 hover:bg-gray-100"
                        >
                          Marquer payé
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}