import express from "express";
import Sujet from "../models/Sujet.js";
import User from "../models/User.js";

const router = express.Router();

// GET /api/sujets -> Récupérer tous les sujets
router.get("/sujet", async (req, res) => {
  try {
    const sujets = await Sujet.find()
      .populate("etudiant", "nom prenom")
      .populate("encadrant", "nom prenom departement");
    res.json(sujets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/users?role=ENCADRANT -> Récupérer tous les encadrants
router.get("/users", async (req, res) => {
  try {
    const role = req.query.role;
    const users = await User.find(role ? { role } : {}).select("nom prenom departement role");
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// POST /api/affecter-encadrant -> Affecter un encadrant à un sujet et à l'étudiant
router.post("/affecter-encadrant", async (req, res) => {
  try {
    const { sujetId, encadrantId } = req.body;

    // 1️ Récupérer le sujet
    const sujet = await Sujet.findById(sujetId).populate("etudiant");
    if (!sujet) return res.status(404).json({ message: "Sujet non trouvé" });

    // 2️ Récupérer l'encadrant
    const encadrant = await User.findById(encadrantId);
    if (!encadrant || encadrant.role !== "ENCADRANT")
      return res.status(404).json({ message: "Encadrant non trouvé ou rôle invalide" });

    // 3️ Affecter l'encadrant au sujet
    sujet.encadrant = encadrantId;
    await sujet.save();

    // 4️ Ajouter l'étudiant à la liste des étudiants encadrés par l'encadrant
    const etudiant = sujet.etudiant;
    if (etudiant) {
      if (!encadrant.etudiantsEncadres.includes(etudiant._id)) {
        encadrant.etudiantsEncadres.push(etudiant._id);
        await encadrant.save();
      }

      // 5️ Mettre à jour l'étudiant pour qu'il ait aussi le champ encadrant
      etudiant.encadrant = encadrantId;
      etudiant.sujet = sujet._id;
      await etudiant.save();
    }

    res.json({ message: "Encadrant affecté au sujet et à l'étudiant avec succès", sujet });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;
