import React, { useState } from "react";
import axios from "axios";

export default function CreerReunion() {
  const token = localStorage.getItem("token"); // 🔹 token JWT de l'encadrant

  const [form, setForm] = useState({
    date: "",
    duree: "",
    type: "Présentiel",
    lieu: "",
    lien: "",
    ordreDuJour: "",
  });

  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Gestion des champs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Soumission du formulaire
  const submit = async () => {
    setMessage(null);

    // 1️⃣ Validation frontend
    if (!form.date || !form.duree || !form.ordreDuJour) {
      setMessage({ type: "error", text: "Veuillez remplir tous les champs obligatoires." });
      return;
    }
    if (form.type === "Présentiel" && !form.lieu) {
      setMessage({ type: "error", text: "Veuillez saisir le lieu pour la réunion présentielle." });
      return;
    }
    if (form.type === "En ligne" && !form.lien) {
      setMessage({ type: "error", text: "Veuillez saisir le lien pour la réunion en ligne." });
      return;
    }

    if (!token) {
      setMessage({ type: "error", text: "Token manquant. Veuillez vous reconnecter." });
      return;
    }

    setLoading(true);

    try {
      // 2️⃣ Envoi au backend
      const res = await axios.post(
        "http://localhost:5000/api/reunions",
        {
          date: form.date,
          duree: Number(form.duree),
          type: form.type,
          lieu: form.type === "Présentiel" ? form.lieu : undefined,
          lien: form.type === "En ligne" ? form.lien : undefined,
          ordreDuJour: form.ordreDuJour,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`, // 🔹 token JWT
          },
        }
      );

      setMessage({ type: "success", text: res.data.message || "Réunion créée avec succès." });

      // 3️⃣ Réinitialiser le formulaire
      setForm({
        date: "",
        duree: "",
        type: "Présentiel",
        lieu: "",
        lien: "",
        ordreDuJour: "",
      });
    } catch (err) {
      console.error(err.response?.data || err.message);
      if (err.response?.status === 403) {
        setMessage({ type: "error", text: "Token invalide ou expiré. Veuillez vous reconnecter." });
      } else {
        setMessage({ type: "error", text: err.response?.data?.message || "Erreur serveur lors de la création de la réunion." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "20px auto" }}>
      <h3>Créer une réunion</h3>

      {message && (
        <div
          style={{
            padding: "8px",
            marginBottom: "10px",
            color: message.type === "error" ? "red" : "green",
            border: `1px solid ${message.type === "error" ? "red" : "green"}`,
            borderRadius: "4px",
          }}
        >
          {message.text}
        </div>
      )}

      <label>Date et heure *</label>
      <input
        type="datetime-local"
        name="date"
        value={form.date}
        onChange={handleChange}
        className="form-control mb-2"
      />

      <label>Durée (minutes) *</label>
      <input
        type="number"
        name="duree"
        value={form.duree}
        onChange={handleChange}
        className="form-control mb-2"
      />

      <label>Type</label>
      <select
        name="type"
        value={form.type}
        onChange={handleChange}
        className="form-control mb-2"
      >
        <option>Présentiel</option>
        <option>En ligne</option>
      </select>

      {form.type === "Présentiel" && (
        <>
          <label>Lieu *</label>
          <input
            type="text"
            name="lieu"
            value={form.lieu}
            onChange={handleChange}
            className="form-control mb-2"
          />
        </>
      )}

      {form.type === "En ligne" && (
        <>
          <label>Lien *</label>
          <input
            type="url"
            name="lien"
            value={form.lien}
            onChange={handleChange}
            className="form-control mb-2"
          />
        </>
      )}

      <label>Ordre du jour *</label>
      <textarea
        name="ordreDuJour"
        value={form.ordreDuJour}
        onChange={handleChange}
        className="form-control mb-2"
      />

      <button
        className="btn btn-primary"
        onClick={submit}
        disabled={loading}
      >
        {loading ? "Création..." : "Créer la réunion"}
      </button>

      {form.type === "En ligne" && form.lien && (
        <div style={{ marginTop: "10px" }}>
          <a
            href={form.lien}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-success"
          >
            Rejoindre la réunion
          </a>
        </div>
      )}
    </div>
  );
}
