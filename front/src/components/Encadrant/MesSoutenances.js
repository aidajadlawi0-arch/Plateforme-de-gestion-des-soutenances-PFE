import { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Button, Form, Spinner, Alert } from "react-bootstrap";

export default function MonSoutenances() {
  const [soutenances, setSoutenances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  
  
  const [jurys, setJurys] = useState([]);

  const token = localStorage.getItem("token");

  // ------------------- FETCH -------------------
  const fetchSoutenances = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/mes-soutenances-jury", {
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
              <th className="p-3 border-b">Heure début</th>
              <th className="p-3 border-b">Heure fin</th>
              <th className="py-3 px-4 text-left text-gray-700 font-medium border-b">Salle</th>
              <th className="py-3 px-4 text-left text-gray-700 font-medium border-b">Jurys</th>
             
            </tr>
          </thead>
          <tbody>
            {soutenances.map(s => (
              <tr key={s._id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="py-2 px-4 border-b">{s.sujet?.titre}</td>
                <td className="py-2 px-4 border-b">{s.etudiant?.prenom} {s.etudiant?.nom}</td>
                <td className="py-2 px-4 border-b">{s.date?.split("T")[0]}</td>
                <td className="py-2 px-4 border-b">{s.heureDebut}</td>
                <td className="py-2 px-4 border-b">{s.heureFin}</td>
                <td className="py-2 px-4 border-b">{s.salle}</td>
                <td className="py-2 px-4 border-b">
                  {s.jury.map(j => (
                    <div key={j._id} className="text-gray-700">{j.prenom} {j.nom}</div>
                  ))}
                </td>
                
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      
    </div>
  );
}
