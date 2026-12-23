// src/components/ListeSujets.js
import { useEffect, useState } from "react";
import { Card, Table, Button, Spinner, Badge, Alert } from "react-bootstrap";
import axios from "axios";

export default function ListeSujets() {
  const [sujets, setSujets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSujets();
  }, []);

  const fetchSujets = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.get("http://localhost:5000/api/sujets", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      setSujets(res.data);
    } catch (err) {
      console.error("Erreur fetch sujets:", err);
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des propositions de sujets."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleValidation = async (id, nouveauStatut) => {
    if (!window.confirm(`Confirmer le passage au statut "${nouveauStatut}" ?`))
      return;

    try {
      await axios.put(
        `http://localhost:5000/api/sujets/${id}`,
        { statut: nouveauStatut },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        }
      );

      setSujets((prev) =>
        prev.map((s) => (s._id === id ? { ...s, statut: nouveauStatut } : s))
      );
    } catch (err) {
      console.error("Erreur validation:", err);
      alert(
        err.response?.data?.message ||
          "Erreur lors de la mise à jour du statut."
      );
    }
  };

  const getBadgeVariant = (statut) => {
    switch (statut) {
      case "Accepté":
        return "success";
      case "Refusé":
        return "danger";
      case "En cours":
        return "primary";
      case "Terminé":
        return "info";
      case "Proposé":
        return "secondary";
      default:
        return "warning";
    }
  };

  return (
    <Card className="shadow-sm border-0">
      <Card.Body>
        <Card.Title className="mb-4 d-flex align-items-center gap-2">
          <i className="bi bi-file-earmark-text-fill"></i>
          Gestion des propositions de sujets PFE
        </Card.Title>

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Chargement des propositions...</p>
          </div>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {!loading && !error && sujets.length === 0 && (
          <Alert variant="info">
            Aucune proposition de sujet n'a encore été soumise.
          </Alert>
        )}

        {!loading && sujets.length > 0 && (
          <Table hover responsive bordered className="align-middle">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Titre</th>
                <th>Domaine</th>
                
                <th>Description</th>
                <th>Durée (mois)</th>
                <th>Niveau</th>
                <th>Statut</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sujets.map((sujet, index) => (
                <tr key={sujet._id}>
                  <td>{index + 1}</td>
                  <td className="fw-semibold">{sujet.titre}</td>
                  <td>{sujet.domaine || "-"}</td>
                  
                  <td style={{ maxWidth: "250px" }}>
                    {sujet.description
                      ? sujet.description.substring(0, 100) +
                        (sujet.description.length > 100 ? "..." : "")
                      : <span className="text-muted fst-italic">Pas de description</span>}
                  </td>
                  <td>{sujet.dureeMois || "-"}</td>
                  <td>{sujet.niveauRequis || "-"}</td>
                  <td>
                    <Badge bg={getBadgeVariant(sujet.statut)} className="fs-6">
                      {sujet.statut || "Proposé"}
                    </Badge>
                  </td>
                  <td className="text-center">
                    <Button
                      variant="outline-success"
                      size="sm"
                      className="me-2 mb-1"
                      disabled={sujet.statut === "Accepté" || sujet.statut === "En cours"}
                      onClick={() => handleValidation(sujet._id, "Accepté")}
                      title="Accepter"
                    >
                      <i className="bi bi-check-circle-fill"></i> Accepter
                    </Button>

                    <Button
                      variant="outline-danger"
                      size="sm"
                      disabled={sujet.statut === "Refusé"}
                      onClick={() => handleValidation(sujet._id, "Refusé")}
                      title="Refuser"
                    >
                      <i className="bi bi-x-circle-fill"></i> Refuser
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );
}
