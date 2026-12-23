import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const StatutSujet = () => {
  const [sujet, setSujet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchSujet = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Non authentifié");

        const res = await axios.get("http://localhost:5000/api/sujets/mon-projet", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setSujet(res.data.sujet);
      } catch (err) {
        setMessage(err.response?.data?.message || "Erreur lors de la récupération du projet");
      } finally {
        setLoading(false);
      }
    };

    fetchSujet();
  }, []);

  if (loading) return <p className="text-center mt-5">Chargement...</p>;
  if (message) return <p className="text-center text-danger mt-5">{message}</p>;
  if (!sujet) return <p className="text-center mt-5">Vous n'avez pas encore proposé de projet.</p>;

  // Fonction pour styliser le badge selon le statut
  const statutBadge = (statut) => {
    switch (statut) {
      case "Validé":
        return "bg-success";
      case "Refusé":
        return "bg-danger";
      case "En attente":
        return "bg-warning text-dark";
      case "Proposé":
        return "bg-info text-dark";
      case "En cours":
        return "bg-primary";
      case "Terminé":
        return "bg-secondary";
      default:
        return "bg-light text-dark";
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow-lg rounded-4 border-0">
            <div className="card-header bg-dark text-white text-center rounded-top-4">
              <h3 className="mb-0">{sujet.titre}</h3>
            </div>
            <div className="card-body p-4">
              <p><strong>Description :</strong> {sujet.description}</p>
              <p><strong>Domaine :</strong> {sujet.domaine}</p>
             
              <p><strong>Durée :</strong> {sujet.dureeMois} mois</p>
              <p><strong>Niveau requis :</strong> {sujet.niveauRequis}</p>
              <p>
                <strong>Type :</strong> {sujet.type} |{" "}
                <strong>Statut :</strong>{" "}
                <span className={`badge ${statutBadge(sujet.statut)} rounded-pill`}>
                  {sujet.statut}
                </span>
              </p>
              <p>
  <strong>Encadrant :</strong>{" "}
  {sujet.encadrant ? (
    <span className="text-success fw-semibold">
      {sujet.encadrant.prenom} {sujet.encadrant.nom}
      {" "}({sujet.encadrant.email})
    </span>
  ) : (
    <span className="text-muted">
      Pas encore affecté
    </span>
  )}
</p>

              <p><strong>Date de proposition :</strong> {new Date(sujet.dateProposition).toLocaleDateString()}</p>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatutSujet;
