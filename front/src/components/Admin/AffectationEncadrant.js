import { useEffect, useState } from "react";
import axios from "axios";

export default function AffectationEncadrant() {
  const [sujets, setSujets] = useState([]);
  const [encadrants, setEncadrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEncadrant, setSelectedEncadrant] = useState({});
  const [error, setError] = useState(null);

  // Charger les sujets et encadrants
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const sujetsRes = await axios.get("http://localhost:5000/api/sujet");
      const encadrantsRes = await axios.get(
        "http://localhost:5000/api/users?role=ENCADRANT"
      );

      // Filtrer uniquement les sujets acceptés ou en cours
      const sujetsValides = sujetsRes.data.filter(
        (s) =>
          s.statut &&
          ["accepté", "en cours"].includes(s.statut.toLowerCase())
      );

      setSujets(sujetsValides);
      setEncadrants(encadrantsRes.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Erreur lors du chargement des sujets."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAffectation = async (sujetId) => {
    const encadrantId = selectedEncadrant[sujetId];
    if (!encadrantId) return alert("Veuillez choisir un encadrant");

    try {
      await axios.post("http://localhost:5000/api/affecter-encadrant", {
        sujetId,
        encadrantId,
      });

      alert("Encadrant affecté avec succès !");

      // Mettre à jour localement le tableau
      setSujets((prev) =>
        prev.map((s) =>
          s._id === sujetId
            ? { ...s, encadrant: encadrants.find((e) => e._id === encadrantId) }
            : s
        )
      );
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message || "Erreur lors de l'affectation."
      );
    }
  };

  if (loading) return <p>Chargement des sujets...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>
        Affectation des encadrants
      </h2>

      {sujets.length === 0 ? (
        <p>Aucun sujet accepté ou en cours pour le moment.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#f2f2f2" }}>
              <th style={thStyle}>Titre</th>
              <th style={thStyle}>Étudiant</th>
              <th style={thStyle}>Encadrant actuel</th>
              <th style={thStyle}>Sélectionner un encadrant</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>
          <tbody>
            {sujets.map((sujet) => {
              const etudiantNom = sujet.etudiant?.nom || "Étudiant inconnu";
              const etudiantPrenom = sujet.etudiant?.prenom || "";
              const encadrantNom = sujet.encadrant?.nom || "Aucun";
              const encadrantPrenom = sujet.encadrant?.prenom || "";
              const encadrantDepartement = sujet.encadrant?.departement || "";


              return (
                <tr key={sujet._id} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={tdStyle}>{sujet.titre}</td>
                  <td style={tdStyle}>{`${etudiantNom} ${etudiantPrenom}`}</td>
                  <td style={tdStyle}>{`${encadrantNom} ${encadrantPrenom} ${encadrantDepartement}`}</td>
                  <td style={tdStyle}>
                    <select
                      value={selectedEncadrant[sujet._id] || ""}
                      onChange={(e) =>
                        setSelectedEncadrant((prev) => ({
                          ...prev,
                          [sujet._id]: e.target.value,
                        }))
                      }
                    >
                      <option value="">-- Sélectionner --</option>
                      {encadrants.map((encadrant) => (
                        <option key={encadrant._id} value={encadrant._id}>
                          {encadrant.nom} {encadrant.prenom} {encadrant.departement}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={tdStyle}>
                    <button
                      onClick={() => handleAffectation(sujet._id)}
                      disabled={sujet.encadrant !== null}
                    >
                      Affecter
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

const thStyle = {
  textAlign: "left",
  padding: "8px",
  borderBottom: "1px solid #ccc",
};

const tdStyle = {
  padding: "8px",
};
