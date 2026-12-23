import express from "express";
import {
  creerReunion,
  //getContexteReunion,
  getReunionsEncadrant,
  getReunionsEtudiant,
  ajouterCompteRendu,
  modifierReunion,
  supprimerReunion,
} from "../controllers/reunionController.js";
import {authMiddleware }from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, creerReunion);
router.get("/encadrant", authMiddleware, getReunionsEncadrant);
router.get("/etudiant", authMiddleware, getReunionsEtudiant);
router.put("/:id/compte-rendu", authMiddleware, ajouterCompteRendu);
//router.get("/context", authMiddleware, getContexteReunion);
router.put("/:id",authMiddleware, modifierReunion);             // Modifier une réunion
router.delete("/:id",authMiddleware, supprimerReunion);         // Supprimer une réunio
//router.get("/", getReunionsEncadrant);           // Récupérer toutes les réunions
export default router;
