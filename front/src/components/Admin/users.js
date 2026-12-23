import React, { useState, useEffect, useCallback } from 'react';
import { Button, Modal, Form, Table, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';

const API_URL = "http://localhost:5000/api/users"; 

export default function Users() {
  // États principaux
  const [users, setUsers] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modal ajout
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({
    nom: '', prenom: '', email: '', role: 'ETUDIANT', departement:'', telephone: '', password: ''
  });

  // Modal update
  const [showEditModal, setShowEditModal] = useState(false);
  const [editUser, setEditUser] = useState(null);

  // --- FETCH USERS ---
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentification requise.");

      const res = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du chargement des utilisateurs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // --- HANDLERS AJOUT ---
  const handleShow = () => {
    setNewUser({ nom: '', prenom: '', email: '', role: 'ETUDIANT', departement:'', telephone: '', password: '' });
    setShowModal(true);
  };
  const handleClose = () => { setShowModal(false); setError(null); };
  const handleChange = (e) => { setNewUser({ ...newUser, [e.target.name]: e.target.value }); };
  const handleAddUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentification requise.");
      await axios.post(`${API_URL}/adduser`, newUser, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
      handleClose();
      alert("Utilisateur ajouté avec succès !");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'ajout de l'utilisateur.");
    } finally {
      setLoading(false);
    }
  };

  // --- HANDLERS SUPPRESSION ---
  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;
    setError(null);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
      alert("Utilisateur supprimé avec succès.");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  // --- HANDLERS MODIFICATION ---
  const handleEditUser = (user) => {
    setEditUser({
      _id: user._id,
      nom: user.nom || "",
      prenom: user.prenom || "",
      telephone: user.telephone || "",
      email: user.email || "",
      departement: user.departement || "",
      role: user.role || "ETUDIANT"
    });
    setShowEditModal(true);
  };
  const handleEditChange = (e) => {
    setEditUser({ ...editUser, [e.target.name]: e.target.value });
  };
  const handleUpdateUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_URL}/${editUser._id}`, editUser, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
      setShowEditModal(false);
      alert("Utilisateur modifié avec succès !");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la modification.");
    } finally {
      setLoading(false);
    }
  };

  // --- RENDER ---
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#0f172a', fontSize: '28px' }}>Gestion des utilisateurs</h1>
        <Button onClick={handleShow} style={{ backgroundColor: '#9A6528', borderColor: '#9A6528' }}>
          <i className="bi bi-plus-circle me-2"></i> Ajouter Utilisateur
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="d-flex justify-content-center mt-5">
          <Spinner animation="border" style={{ color: '#9A6528' }} />
        </div>
      ) : (
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <Table striped hover responsive>
            <thead>
              <tr>
                <th></th>
                <th>Nom complet</th>
                <th>telephone</th>
                <th>Email</th>
                <th>Département</th>
                <th>Rôle</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td><i className="bi bi-person-circle text-secondary"></i></td>
                  <td>{user.prenom} {user.nom}</td>
                  <td>{user.telephone}</td>
                  <td>{user.email}</td>
                  <td>{user.departement}</td>
                  <td>
                    <span className={`badge ${user.role === 'ADMIN' ? 'bg-danger' : user.role === 'ENCADRANT' ? 'bg-info' : 'bg-secondary'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="me-2"
                      style={{ color: '#9A6528', borderColor: '#9A6528' }}
                      onClick={() => handleEditUser(user)}
                    >
                      <i className="bi bi-pencil-square"></i>
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDeleteUser(user._id)}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {/* MODAL AJOUT */}
      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Ajouter un nouvel utilisateur</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Nom</Form.Label>
              <Form.Control name="nom" value={newUser.nom} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Prénom</Form.Label>
              <Form.Control name="prenom" value={newUser.prenom} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>telephone</Form.Label>
              <Form.Control name="telephone" value={newUser.telephone} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={newUser.email} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Département</Form.Label>
              <Form.Control name="departement" value={newUser.departement} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Mot de passe initial</Form.Label>
              <Form.Control type="password" name="password" value={newUser.password} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rôle</Form.Label>
              <Form.Select name="role" value={newUser.role} onChange={handleChange}>
                <option value="ETUDIANT">Étudiant</option>
                <option value="ENCADRANT">Encadrant</option>
                <option value="ADMIN">Admin</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Annuler</Button>
          <Button onClick={handleAddUser} style={{ backgroundColor: '#9A6528', borderColor: '#9A6528' }}>Sauvegarder</Button>
        </Modal.Footer>
      </Modal>

      {/* MODAL UPDATE */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Modifier utilisateur</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editUser && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Nom</Form.Label>
                <Form.Control name="nom" value={editUser.nom} onChange={handleEditChange} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Prénom</Form.Label>
                <Form.Control name="prenom" value={editUser.prenom} onChange={handleEditChange} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>telephone</Form.Label>
                <Form.Control name="telephone" value={editUser.telephone} onChange={handleEditChange} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control type="email" name="email" value={editUser.email} onChange={handleEditChange} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Département</Form.Label>
                <Form.Control name="departement" value={editUser.departement} onChange={handleEditChange} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Rôle</Form.Label>
                <Form.Select name="role" value={editUser.role} onChange={handleEditChange}>
                  <option value="ETUDIANT">Étudiant</option>
                  <option value="ENCADRANT">Encadrant</option>
                  <option value="ADMIN">Admin</option>
                </Form.Select>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>Annuler</Button>
          <Button onClick={handleUpdateUser} style={{ backgroundColor: '#9A6528', borderColor: '#9A6528' }}>Sauvegarder</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
