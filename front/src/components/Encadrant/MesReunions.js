import React, { useEffect, useState } from "react";
import axios from "axios";

export default function MesReunions() {
  const token = localStorage.getItem("token"); // token JWT
  const [reunions, setReunions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [editingReunion, setEditingReunion] = useState(null); // ✅ pour modification

  // 🔹 Récupérer les réunions
  const fetchReunions = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/reunions/encadrant", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReunions(res.data.data);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur serveur" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReunions();
  }, []);

  // 🔹 Supprimer une réunion
  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette réunion ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/reunions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage({ type: "success", text: "Réunion supprimée" });
      fetchReunions();
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur serveur" });
    }
  };

  // 🔹 Préparer la modification
  const handleEdit = (reunion) => {
    setEditingReunion({
      id: reunion._id,
      date: new Date(reunion.date).toISOString().slice(0, 16), // pour datetime-local
      duree: reunion.duree,
      type: reunion.type,
      lieu: reunion.lieu || "",
      lien: reunion.lien || "",
      ordreDuJour: reunion.ordreDuJour,
    });
    setMessage(null);
  };

  // 🔹 Changement des champs pour la modification
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditingReunion((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Soumettre la modification
  const handleSubmitEdit = async () => {
    const { id, date, duree, type, lieu, lien, ordreDuJour } = editingReunion;

    if (!date || !duree || !ordreDuJour) {
      setMessage({ type: "error", text: "Veuillez remplir tous les champs obligatoires" });
      return;
    }
    if (type === "Présentiel" && !lieu) {
      setMessage({ type: "error", text: "Veuillez saisir le lieu" });
      return;
    }
    if (type === "En ligne" && !lien) {
      setMessage({ type: "error", text: "Veuillez saisir le lien" });
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/reunions/${id}`, { date, duree, type, lieu, lien, ordreDuJour }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage({ type: "success", text: "Réunion modifiée avec succès" });
      setEditingReunion(null);
      fetchReunions();
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur serveur" });
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "20px auto" }}>
      <h2>Mes réunions</h2>

      {message && (
        <div
          style={{
            marginBottom: "10px",
            padding: "8px",
            color: message.type === "error" ? "red" : "green",
            border: `1px solid ${message.type === "error" ? "red" : "green"}`,
            borderRadius: "4px",
          }}
        >
          {message.text}
        </div>
      )}

      {/* 🔹 Formulaire de modification */}
      {editingReunion && (
        <div style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "20px", borderRadius: "5px" }}>
          <h4>Modifier réunion</h4>

          <label>Date et heure *</label>
          <input type="datetime-local" name="date" value={editingReunion.date} onChange={handleChange} className="form-control mb-2" />

          <label>Durée (minutes) *</label>
          <input type="number" name="duree" value={editingReunion.duree} onChange={handleChange} className="form-control mb-2" />

          <label>Type</label>
          <select name="type" value={editingReunion.type} onChange={handleChange} className="form-control mb-2">
            <option>Présentiel</option>
            <option>En ligne</option>
          </select>

          {editingReunion.type === "Présentiel" && (
            <>
              <label>Lieu *</label>
              <input type="text" name="lieu" value={editingReunion.lieu} onChange={handleChange} className="form-control mb-2" />
            </>
          )}

          {editingReunion.type === "En ligne" && (
            <>
              <label>Lien *</label>
              <input type="url" name="lien" value={editingReunion.lien} onChange={handleChange} className="form-control mb-2" />
            </>
          )}

          <label>Ordre du jour *</label>
          <textarea name="ordreDuJour" value={editingReunion.ordreDuJour} onChange={handleChange} className="form-control mb-2" />

          <button className="btn btn-success me-2" onClick={handleSubmitEdit}>Enregistrer</button>
          <button className="btn btn-secondary" onClick={() => setEditingReunion(null)}>Annuler</button>
        </div>
      )}

      {/* 🔹 Tableau des réunions */}
      {loading ? (
        <p>Chargement...</p>
      ) : reunions.length === 0 ? (
        <p>Aucune réunion planifiée</p>
      ) : (
        <table className="table table-bordered table-striped">
          <thead className="table-dark">
            <tr>
              <th>Date</th>
              <th>Durée</th>
              <th>Type</th>
              <th>Lieu / Lien</th>
              <th>Ordre du jour</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reunions.map((r) => (
              <tr key={r._id}>
                <td>{new Date(r.date).toLocaleString()}</td>
                <td>{r.duree} min</td>
                <td>{r.type}</td>
                <td>{r.type === "Présentiel" ? r.lieu : r.lien}</td>
                <td>{r.ordreDuJour}</td>
                <td>{r.statut}</td>
                <td>
                  <button className="btn btn-sm btn-warning me-1" onClick={() => handleEdit(r)}>Modifier</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(r._id)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
