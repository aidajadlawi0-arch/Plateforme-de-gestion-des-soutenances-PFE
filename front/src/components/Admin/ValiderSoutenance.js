import { useState } from "react";
import { Card, Button, Form } from "react-bootstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function ValiderSoutenance() {
  const [soutenance, setSoutenance] = useState([
    { etudiant: "Aida J.", sujet: "IA et éducation", date: null }
  ]);

  const handleChange = (index, date) => {
    const updated = [...soutenance];
    updated[index].date = date;
    setSoutenance(updated);
  };

  const handleValider = (index) => {
    const etu = soutenance[index];
    if (!etu.date) return alert("Veuillez choisir une date et heure !");
    alert(`Soutenance de ${etu.etudiant} validée le ${etu.date.toLocaleString()}`);
  };

  return (
    <Card className="mt-4">
      <Card.Body>
        <Card.Title>Validation des dates de soutenance</Card.Title>
        {soutenance.map((s, i) => (
          <div key={i} className="mb-3 border-bottom pb-3">
            <p><strong>Étudiant :</strong> {s.etudiant}</p>
            <p><strong>Sujet :</strong> {s.sujet}</p>
            <Form.Label>Choisir date et heure</Form.Label>
            <div className="d-flex align-items-center gap-2 mb-2">
              <DatePicker
                selected={s.date}
                onChange={(date) => handleChange(i, date)}
                showTimeSelect
                dateFormat="Pp"
                className="form-control"
              />
              <Button variant="success" onClick={() => handleValider(i)}>
                Valider
              </Button>
            </div>
          </div>
        ))}
      </Card.Body>
    </Card>
  );
}
