import React, { useEffect, useState } from "react";
import axios from "axios";

export default function ReunionsSuivi() {
  const token = localStorage.getItem("token");
  const [reunions, setReunions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const fetchReunions = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/reunions/etudiant",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setReunions(res.data.data);
    } catch (err) {
      console.error(err);
      setMessage(
        err.response?.data?.message ||
          "Erreur lors de la récupération des réunions"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReunions();

    // 🔄 Rafraîchissement auto toutes les 30 secondes
    const interval = setInterval(fetchReunions, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ maxWidth: "900px", margin: "20px auto" }}>
      <h2>📅 Réunions avec mon encadrant</h2>

      {message && (
        <div
          style={{
            padding: "10px",
            border: "1px solid red",
            color: "red",
            marginBottom: "10px",
          }}
        >
          {message}
        </div>
      )}

      {loading ? (
        <p>Chargement...</p>
      ) : reunions.length === 0 ? (
        <p>Aucune réunion planifiée pour le moment.</p>
      ) : (
        <table className="table table-bordered table-striped mt-3">
          <thead className="table-dark">
            <tr>
              <th>Date</th>
              <th>Durée</th>
              <th>Type</th>
              <th>Lieu / Lien</th>
              <th>Ordre du jour</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {reunions.map((r) => (
              <tr key={r._id}>
                <td>{new Date(r.date).toLocaleString()}</td>
                <td>{r.duree} min</td>
                <td>{r.type}</td>
                <td>
                  {r.type === "Présentiel" ? (
                    r.lieu
                  ) : (
                    <a href={r.lien} target="_blank" rel="noreferrer">
                      Rejoindre la réunion
                    </a>
                  )}
                </td>
                <td>{r.ordreDuJour}</td>
                <td>
                  <span
                    className={`badge ${
                      r.statut === "Annulée"
                        ? "bg-danger"
                        : r.statut === "Terminée"
                        ? "bg-secondary"
                        : "bg-success"
                    }`}
                  >
                    {r.statut}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
