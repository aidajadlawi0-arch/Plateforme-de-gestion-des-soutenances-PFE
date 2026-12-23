import React, { useEffect, useState } from "react";
import axios from "axios";

export default function DehashE() {
  const [etudiants, setEtudiants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEtudiants();
  }, []);

  const fetchEtudiants = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/encadrant/mes-etudiants", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      setEtudiants(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="p-4">
      <h2 className="mb-4" style={{ color: "#9A6528" }}>Mes étudiants</h2>

      <table className="table table-striped table-bordered">
        <thead className="table-dark">
          <tr>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Email</th>
            <th>Téléphone</th>
            <th>Sujet</th>
            <th>Statut Sujet</th>
          </tr>
        </thead>
        <tbody>
          {etudiants.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>Aucun étudiant encadré</td>
            </tr>
          ) : (
            etudiants.map((e) => (
              <tr key={e._id}>
                <td>{e.nom || "—"}</td>
                <td>{e.prenom || "—"}</td>
                <td>{e.email}</td>
                <td>{e.telephone || "—"}</td>
                <td>{e.sujet?.titre || "—"}</td>
                <td>{e.sujet?.statut || "—"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
