import Sujet from "../models/Sujet.js";
import Soutenance from "../models/Soutenance.js";
import user from "../models/User.js"
import mongoose from "mongoose";

// Convertit "HH:mm" en minutes
const toMinutes = (h) => {
  const [hh, mm] = h.split(":").map(Number);
  return hh * 60 + mm;
};

// ===============================
// GET sujets soutenables
// ===============================
export const getSujetsSoutenables = async (req, res) => {
  try {
    const sujets = await Sujet.find({
      statut: "Accepté",
      encadrant: { $ne: null }
    })
      .populate("etudiant", "nom prenom")
      .populate("encadrant", "nom prenom departement");

    const soutenances = await Soutenance.find();
    const sujetsDejaPlanifies = soutenances.map(s => s.sujet.toString());

    const disponibles = sujets.filter(
      s => !sujetsDejaPlanifies.includes(s._id.toString())
    );

    res.json(disponibles);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ===============================
// POST planifier soutenance
// ===============================
export const planifierSoutenance = async (req, res) => {
  try {
    const {
      sujet,
      etudiant,
      encadrant,
      jury = [],
      date,
      heureDebut,
      heureFin,
      salle
    } = req.body;

    if (!sujet || !etudiant || !encadrant || !date || !heureDebut || !heureFin || !salle) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }

    const debutMinutes = toMinutes(heureDebut);
    const finMinutes = toMinutes(heureFin);

    // 1️⃣ Sujet déjà planifié
    if (await Soutenance.findOne({ sujet })) {
      return res.status(400).json({ message: "Ce sujet a déjà une soutenance." });
    }

    // 2️⃣ Étudiant déjà planifié
    if (await Soutenance.findOne({ etudiant })) {
      return res.status(400).json({ message: "Cet étudiant a déjà une soutenance." });
    }

    // 3️⃣ Conflit salle
    const conflitsSalle = await Soutenance.find({ date, salle });
    for (let s of conflitsSalle) {
      if (debutMinutes < toMinutes(s.heureFin) && finMinutes > toMinutes(s.heureDebut)) {
        return res.status(400).json({ message: "Salle occupée à ce créneau." });
      }
    }

    // 4️⃣ Conflit encadrant
    const conflitsEncadrant = await Soutenance.find({ date, encadrant });
    for (let s of conflitsEncadrant) {
      if (debutMinutes < toMinutes(s.heureFin) && finMinutes > toMinutes(s.heureDebut)) {
        return res.status(400).json({ message: "Encadrant déjà occupé à ce créneau." });
      }
    }

    // 5️⃣ Création
    const soutenance = await Soutenance.create({
      sujet,
      etudiant,
      encadrant,
      jury,
      date,
      heureDebut,
      heureFin,
      salle
    });

    res.status(201).json({
      message: "Soutenance planifiée avec succès",
      soutenance
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
export const getAllSoutenances = async (req, res) => {
  try {
    const soutenances = await Soutenance.find()
      .populate("sujet", "titre")
  .populate("etudiant", "nom prenom")
  .populate("encadrant", "nom prenom")
  .populate("jury", "nom prenom departement");


    // S'assurer que chaque champ existe
    const result = soutenances.map(s => ({
      _id: s._id,
      sujet: s.sujet || { titre: "—" },
      etudiant: s.etudiant || { nom: "—", prenom: "" },
      encadrant: s.encadrant || { nom: "—", prenom: "" },
      jury: s.jury || [],
      date: s.date,
      heureDebut: s.heureDebut,
      heureFin: s.heureFin,
      salle: s.salle,
      statut: s.statut
    }));

    res.json(result);
  } catch (err) {
    console.error("ERREUR getAllSoutenances:", err);
    res.status(500).json({ message: "Erreur serveur lors de la récupération des soutenances" });
  }
};
export const deleteSoutenance = async (req, res) => {
  try {
    const { id } = req.params;

    const soutenance = await Soutenance.findById(id);
    if (!soutenance) {
      return res.status(404).json({ message: "Soutenance introuvable" });
    }

    await soutenance.deleteOne();
    res.json({ message: "Soutenance supprimée avec succès" });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};
export const updateSoutenance = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Soutenance.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Soutenance introuvable" });
    }

    res.json({
      message: "Soutenance modifiée avec succès",
      soutenance: updated
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};
export const getSoutenanceEtudiant = async (req, res) => {
  try {
    const etudiantId = req.user.userId;

    

    const soutenances = await Soutenance.find({
      etudiant: etudiantId
    })
      .populate("sujet")
      .populate("etudiant", "nom prenom")
      .populate("encadrant", "nom prenom departement")
      .populate("jury", "nom prenom");

    

    if (!soutenances || soutenances.length === 0) {
      return res.status(200).json([]); // 
    }

    res.status(200).json(soutenances);
  } catch (error) {
    console.error("ERREUR getSoutenanceEtudiant :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};


/**
 * Récupère toutes les soutenances pour un encadrant/jury
 */
export const getSoutenanceEncadrantJury = async (req, res) => {
  try {
    const encadrantId = req.user.userId;

    const soutenances = await Soutenance.find({
      $or: [
        { encadrant: encadrantId }, // encadrant principal
        { jury: encadrantId }       // ou membre du jury
      ]
    })
      .populate("sujet")
      .populate("etudiant", "nom prenom")
      .populate("encadrant", "nom prenom departement")
      .populate("jury", "nom prenom departement")
      .sort({ date: 1, heureDebut: 1 });

    res.status(200).json(soutenances || []);
  } catch (error) {
    console.error("ERREUR getSoutenanceEncadrantJury :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
