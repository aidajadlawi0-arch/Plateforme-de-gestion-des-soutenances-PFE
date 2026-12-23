import { useEffect, useState } from "react";
import axios from "axios";

export default function PlanificationSoutenance() {
  const [sujets, setSujets] = useState([]);
  const [jurys, setJurys] = useState([]);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  // 🔹 Charger les sujets et jurys
  const loadData = async () => {
    try {
      const sujetsRes = await axios.get("http://localhost:5000/api/sujets-soutenables");
      const jurysRes = await axios.get("http://localhost:5000/api/users?role=ENCADRANT");
      setSujets(sujetsRes.data);
      setJurys(jurysRes.data);
    } catch (err) {
      console.error("Erreur chargement données :", err);
      setMessage({ type: "error", text: "Erreur lors du chargement des sujets ou jurys" });
    }
  };

  // 🔹 Planifier une soutenance pour un sujet
  const planifier = async (sujet) => {
    const data = form[sujet._id] || {};

    if (!data.date || !data.heureDebut || !data.heureFin || !data.salle) {
      setMessage({ type: "error", text: "Veuillez remplir tous les champs obligatoires (date, heures, salle)" });
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/soutenances",
        {
          sujet: sujet._id,
          etudiant: sujet.etudiant._id,
          encadrant: sujet.encadrant._id,
          jury: data.jury || [],
          date: data.date,
          heureDebut: data.heureDebut,
          heureFin: data.heureFin,
          salle: data.salle
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`
          }
        }
      );

      setMessage({ type: "success", text: "Soutenance planifiée avec succès !" });
      setForm(prev => ({ ...prev, [sujet._id]: {} }));
      loadData(); // recharger les sujets
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Erreur serveur lors de la planification"
      });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Planification des soutenances</h1>

      {message && (
        <div
          className={`mb-4 p-3 rounded ${
            message.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 rounded-lg shadow-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 border-b">Sujet</th>
              <th className="p-3 border-b">Étudiant</th>
              <th className="p-3 border-b">Date</th>
              <th className="p-3 border-b">Heure début</th>
              <th className="p-3 border-b">Heure fin</th>
              <th className="p-3 border-b">Salle</th>
              <th className="p-3 border-b">Jury</th>
              <th className="p-3 border-b">Action</th>
            </tr>
          </thead>
          <tbody>
            {sujets.map(s => (
              <tr key={s._id} className="hover:bg-gray-50">
                <td className="p-2 border-b">{s.titre}</td>
                <td className="p-2 border-b">
                  {s.etudiant ? `${s.etudiant.nom ?? "—"} ${s.etudiant.prenom ?? ""}` : "Étudiant inconnu"}
                </td>

                <td className="p-2 border-b">
                  <input
                    type="date"
                    className="border rounded px-2 py-1 w-full"
                    value={form[s._id]?.date || ""}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        [s._id]: { ...prev[s._id], date: e.target.value }
                      }))
                    }
                  />
                </td>

                <td className="p-2 border-b">
                  <input
                    type="time"
                    className="border rounded px-2 py-1 w-full"
                    value={form[s._id]?.heureDebut || ""}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        [s._id]: { ...prev[s._id], heureDebut: e.target.value }
                      }))
                    }
                  />
                </td>

                <td className="p-2 border-b">
                  <input
                    type="time"
                    className="border rounded px-2 py-1 w-full"
                    value={form[s._id]?.heureFin || ""}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        [s._id]: { ...prev[s._id], heureFin: e.target.value }
                      }))
                    }
                  />
                </td>

                <td className="p-2 border-b">
                  <input
                    type="text"
                    placeholder="Salle"
                    className="border rounded px-2 py-1 w-full"
                    value={form[s._id]?.salle || ""}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        [s._id]: { ...prev[s._id], salle: e.target.value }
                      }))
                    }
                  />
                </td>

<td className="p-2 border-b">
  <div className="border rounded p-2 max-h-40 overflow-y-auto">
    {jurys.map(j => (
      <label
        key={j._id}
        className="flex items-center gap-2 py-1 border-b last:border-b-0"
      >
        <input
          type="checkbox"
          checked={form[s._id]?.jury?.includes(j._id) || false}
          onChange={e => {
            setForm(prev => {
              const selected = prev[s._id]?.jury || [];
              return {
                ...prev,
                [s._id]: {
                  ...prev[s._id],
                  jury: e.target.checked
                    ? [...selected, j._id]
                    : selected.filter(id => id !== j._id)
                }
              };
            });
          }}
        />
        <span>
          {j.nom} {j.prenom}
          {j.departement && (
            <span className="text-gray-500"> — {j.departement}</span>
          )}
        </span>
      </label>
    ))}
  </div>
</td>



                <td className="p-2 border-b">
                  <button
                    onClick={() => planifier(s)}
                    className="bg-blue-500 text-black px-3 py-1 rounded hover:bg-blue-600"
                  >
                    Planifier
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
