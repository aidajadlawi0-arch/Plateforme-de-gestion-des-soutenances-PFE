import express from "express";
import {
  ajouterSujet,
  getSujets,
 getMonSujet,
  mettreAJourStatut,
  getSujetsAcceptes,
  affecterEncadrant,
  getSujetStatut
} from "../controllers/SujetController.js";

import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

//  route protégée
router.post("/", authMiddleware, ajouterSujet);

// routes publiques ou admin
router.get("/", getSujets);
//router.get("/byEtudiant/:id", getSujetByEtudiant);
router.put("/:id", mettreAJourStatut);
router.get("/acceptees", getSujetsAcceptes);
router.put("/:id/affecter", affecterEncadrant);
router.get("/statut/:email", getSujetStatut);
// GET /api/sujets/mon-projet
router.get("/mon-projet", authMiddleware, getMonSujet);


export default router;
