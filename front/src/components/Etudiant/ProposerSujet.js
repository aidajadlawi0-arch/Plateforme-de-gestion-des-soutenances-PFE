import React, { useState } from "react";
import axios from "axios";

const ProposerSujet = () => {
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    domaine: "",
    
    dureeMois: "",
    niveauRequis: "Master 1",
    type: "PFE",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", isError: false });

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Non authentifié");

      const payload = {
        titre: formData.titre,
        description: formData.description,
        domaine: formData.domaine,
       
        dureeMois: Number(formData.dureeMois),
        niveauRequis: formData.niveauRequis,
        type: formData.type,
      };

      const res = await axios.post(
        "http://localhost:5000/api/sujets",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setMessage({
        text: res.data.message || "Sujet proposé avec succès",
        isError: false,
      });

      setFormData({
        titre: "",
        description: "",
        domaine: "",
       
        dureeMois: "",
        niveauRequis: "Master 1",
        type: "PFE",
      });
    } catch (err) {
      setMessage({
        text:
          err.response?.data?.message ||
          "Erreur lors de l'envoi du sujet",
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        {/* Carte plus large */}
        <div className="col-lg-10 col-md-12">
          <div
            className="card shadow rounded-4 border-0 p-4"
            style={{ maxWidth: "1000px", margin: "0 auto" }}
          >
            <h3 className="text-center mb-4 p-2 bg-dark text-white rounded-3">
              Proposer un sujet de PFE
            </h3>

            {message.text && (
              <div
                className={`alert ${
                  message.isError ? "alert-danger" : "alert-success"
                } mt-3`}
              >
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-3">
              {/* Titre */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Titre du sujet</label>
                <input
                  type="text"
                  name="titre"
                  value={formData.titre}
                  onChange={handleChange}
                  className="form-control form-control-lg"
                  placeholder="Ex: Gestion de PFE"
                />
              </div>

              {/* Description */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="form-control form-control-lg"
                  rows="5"
                  placeholder="Décrire votre sujet"
                />
              </div>

              {/* Domaine et Technologies */}
              <div className="row mb-3">
                <div className="col-md-6 mb-3 mb-md-0">
                  <label className="form-label fw-semibold">Domaine</label>
                  <input
                    type="text"
                    name="domaine"
                    value={formData.domaine}
                    onChange={handleChange}
                    className="form-control form-control-lg"
                    placeholder="Ex: Cybersécurité"
                  />
                </div>
               
              </div>

              {/* Durée et Niveau */}
              <div className="row mb-3">
                <div className="col-md-6 mb-3 mb-md-0">
                  <label className="form-label fw-semibold">Durée (mois)</label>
                  <input
                    type="number"
                    name="dureeMois"
                    value={formData.dureeMois}
                    onChange={handleChange}
                    className="form-control form-control-lg"
                    placeholder="Ex: 3"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Niveau requis</label>
                  <select
                    name="niveauRequis"
                    value={formData.niveauRequis}
                    onChange={handleChange}
                    className="form-select form-select-lg"
                  >
                    <option>Licence 3</option>
                    <option>Master 1</option>
                    <option>Master 2</option>
                  </select>
                </div>
              </div>

              {/* Type */}
              <div className="mb-4">
                <label className="form-label fw-semibold">Type de projet</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="form-select form-select-lg"
                >
                  <option>PFE</option>
                  <option>PFA</option>
                  <option>Stage d'été</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-danger btn-lg w-100"
                disabled={loading}
              >
                {loading ? "Envoi..." : "Proposer le sujet"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposerSujet;
