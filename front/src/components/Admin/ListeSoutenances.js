import { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Button, Form, Spinner, Alert } from "react-bootstrap";

export default function ListeSoutenancesPro() {
  const [soutenances, setSoutenances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [jurys, setJurys] = useState([]);

  const token = localStorage.getItem("token");

  // ------------------- FETCH -------------------
  const fetchSoutenances = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/allSoutenance", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSoutenances(res.data);
    } catch (err) {
      setError("Erreur chargement soutenances");
    } finally {
      setLoading(false);
    }
  };

  const fetchJurys = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users?role=ENCADRANT", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJurys(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSoutenances();
    fetchJurys();
  }, []);

  // ------------------- SUPPRIMER -------------------
  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette soutenance ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchSoutenances();
    } catch {
      alert("Erreur suppression");
    }
  };

  // ------------------- MODIFICATION -------------------
  const handleEdit = (s) => {
    setEditData({
      ...s,
      jury: s.jury.map(j => j._id),
    });
    setShowEditModal(true);
  };

  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleJuryChange = (id) => {
    const updated = editData.jury.includes(id)
      ? editData.jury.filter(j => j !== id)
      : [...editData.jury, id];
    setEditData({ ...editData, jury: updated });
  };

  const handleUpdate = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/${editData._id}`,
        editData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowEditModal(false);
      fetchSoutenances();
    } catch {
      alert("Erreur modification");
    }
  };

  // ------------------- RENDER -------------------
  if (loading) return <div className="flex justify-center items-center mt-20"><Spinner animation="border" /></div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Liste des soutenances</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <div className="overflow-x-auto shadow-lg rounded-lg">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-3 px-4 text-left text-gray-700 font-medium border-b">Sujet</th>
              <th className="py-3 px-4 text-left text-gray-700 font-medium border-b">Étudiant</th>
              <th className="py-3 px-4 text-left text-gray-700 font-medium border-b">Date</th>
              <th className="py-3 px-4 text-left text-gray-700 font-medium border-b">Salle</th>
              <th className="py-3 px-4 text-left text-gray-700 font-medium border-b">Jurys</th>
              <th className="py-3 px-4 text-center text-gray-700 font-medium border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {soutenances.map(s => (
              <tr key={s._id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="py-2 px-4 border-b">{s.sujet?.titre}</td>
                <td className="py-2 px-4 border-b">{s.etudiant?.prenom} {s.etudiant?.nom}</td>
                <td className="py-2 px-4 border-b">{s.date?.split("T")[0]}</td>
                <td className="py-2 px-4 border-b">{s.salle}</td>
                <td className="py-2 px-4 border-b">
                  {s.jury.map(j => (
                    <div key={j._id} className="text-gray-700">{j.prenom} {j.nom}</div>
                  ))}
                </td>
                <td className="py-2 px-4 border-b flex justify-center gap-2">
                  <Button size="sm" variant="warning" onClick={() => handleEdit(s)}>Modifier</Button>
                  <Button size="sm" variant="danger" onClick={() => supprimer(s._id)}>Supprimer</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ------------------- MODAL EDIT ------------------- */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg" centered>
        <Modal.Header closeButton className="bg-gray-100">
          <Modal.Title className="text-lg font-semibold">Modifier soutenance</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editData && (
            <Form className="space-y-3">
              <Form.Group>
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  name="date"
                  value={editData.date?.split("T")[0] || ""}
                  onChange={handleChange}
                />
              </Form.Group>

              <div className="grid grid-cols-2 gap-3">
                <Form.Group>
                  <Form.Label>Heure début</Form.Label>
                  <Form.Control
                    type="time"
                    name="heureDebut"
                    value={editData.heureDebut || ""}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Heure fin</Form.Label>
                  <Form.Control
                    type="time"
                    name="heureFin"
                    value={editData.heureFin || ""}
                    onChange={handleChange}
                  />
                </Form.Group>
              </div>

              <Form.Group>
                <Form.Label>Salle</Form.Label>
                <Form.Control
                  type="text"
                  name="salle"
                  value={editData.salle || ""}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group>
                <Form.Label>Jury</Form.Label>
                <div className="border rounded p-2 max-h-48 overflow-y-auto">
                  {jurys.map(j => (
                    <Form.Check
                      key={j._id}
                      type="checkbox"
                      label={`${j.prenom} ${j.nom}`}
                      checked={editData.jury.includes(j._id)}
                      onChange={() => handleJuryChange(j._id)}
                    />
                  ))}
                </div>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>Annuler</Button>
          <Button variant="success" onClick={handleUpdate}>Enregistrer</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
