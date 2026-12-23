import express from "express";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// 🔹 Route : récupérer les étudiants encadrés
router.get("/mes-etudiants", authMiddleware, async (req, res) => {
  try {
    // Vérifie que l'utilisateur est bien un encadrant
    if (req.user.role !== "ENCADRANT") {
      return res.status(403).json({ message: "Accès refusé : non encadrant" });
    }

    // 🔹 ID de l'encadrant connecté
    const encadrantId = req.user.userId; // ou req.user._id selon ton JWT

    // 🔹 Cherche les étudiants qui ont cet encadrant
    const etudiants = await User.find({ encadrant: encadrantId, role: "ETUDIANT" })
      .select("nom prenom email telephone sujet") // sélectionne les champs utiles
      .populate("sujet", "titre statut"); // ajoute les infos du sujet

    res.json(etudiants);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;
