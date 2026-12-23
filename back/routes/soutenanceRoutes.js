import express from "express";
import {
  getSujetsSoutenables,
  planifierSoutenance,
  getAllSoutenances,
  deleteSoutenance,
  updateSoutenance,
   getSoutenanceEtudiant,
   getSoutenanceEncadrantJury
} from "../controllers/soutenanceController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
const router = express.Router();

router.get("/sujets-soutenables",  getSujetsSoutenables);
router.post("/soutenances", planifierSoutenance);
router.get("/allSoutenance", authMiddleware, getAllSoutenances);
router.get("/etudiant", authMiddleware, (req, res) => {
  console.log("ROUTE /api/etudiant appelée");
  getSoutenanceEtudiant(req, res);
});

// 🔹 Supprimer une soutenance
router.delete("/:id", authMiddleware, deleteSoutenance);

// 🔹 Modifier une soutenance
router.put("/:id", authMiddleware, updateSoutenance);
router.get("/mes-soutenances-jury",authMiddleware, getSoutenanceEncadrantJury);

export default router;
