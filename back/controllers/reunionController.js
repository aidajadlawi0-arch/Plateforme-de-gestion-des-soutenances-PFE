import Reunion from "../models/Reunion.js";
import Sujet from "../models/Sujet.js";
import User from "../models/User.js";


export const creerReunion = async (req, res) => {
  try {
    const { date, duree, type, lieu, lien, ordreDuJour } = req.body;

    if (!date || !duree || !type || !ordreDuJour) {
      return res.status(400).json({
        success: false,
        message: "Les champs date, duree, type et ordreDuJour sont obligatoires",
      });
    }

    const reunion = await Reunion.create({
      encadrant: req.user.userId, // ID de l'encadrant connecté
      date: new Date(date),
      duree: Number(duree),
      type,
      lieu: type === "Présentiel" ? lieu : undefined,
      lien: type === "En ligne" ? lien : undefined,
      ordreDuJour,
      statut: "Planifiée",
    });

    res.status(201).json({
      success: true,
      message: "Réunion créée avec succès",
      data: reunion,
    });
  } catch (error) {
    console.error("Erreur création réunion :", error);
    res.status(500).json({
      success: false,
      message: "Erreur serveur lors de la création de la réunion",
    });
  }
};







// ✏️ Ajouter compte rendu
export const ajouterCompteRendu = async (req, res) => {
  try {
    const reunion = await Reunion.findByIdAndUpdate(
      req.params.id,
      {
        compteRendu: req.body.compteRendu,
        statut: "Effectuée",
      },
      { new: true }
    );
    res.json(reunion);
  } catch (error) {
    res.status(500).json({ message: "Erreur ajout compte rendu" });
  }
};
/*export const  getContexteReunion = async (req, res) => {
  try {
    const encadrantId = req.user.userId;

    // 1️⃣ Récupérer tous les sujets de ses étudiants
    const sujets = await Sujet.find({ encadrant: encadrantId, statut: "Accepté" })
      .populate("etudiant", "nom prenom");

    // 2️⃣ Transformer pour le front
    const data = sujets.map((s) => ({
      sujetId: s._id,
      etudiantId: s.etudiant._id,
      titreSujet: s.titre,
      etudiantNom: `${s.etudiant.nom} ${s.etudiant.prenom}`,
    }));

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur récupération contexte réunions" });
  }
};*/


// 📄 Récupérer toutes les réunions de l'encadrant connecté
export const getReunionsEncadrant = async (req, res) => {
  try {
    const encadrantId = req.user.userId;

    const reunions = await Reunion.find({ encadrant: encadrantId });
    
    res.status(200).json({ success: true, data: reunions });
  } catch (err) {
    console.error("Erreur récupération réunions :", err);
    res.status(500).json({ success: false, message: "Erreur serveur lors de la récupération des réunions" });
  }
};


export const modifierReunion = async (req, res) => {
  try {
    const reunionId = req.params.id;
    const { date, duree, type, lieu, lien, ordreDuJour, statut } = req.body;

    if (!date || !duree || !type || !ordreDuJour) {
      return res.status(400).json({
        success: false,
        message: "Les champs date, duree, type et ordreDuJour sont obligatoires",
      });
    }

    const reunion = await Reunion.findOne({ _id: reunionId, encadrant: req.user.userId });
    if (!reunion) return res.status(404).json({ success: false, message: "Réunion introuvable" });

    reunion.date = new Date(date);
    reunion.duree = Number(duree);
    reunion.type = type;
    reunion.lieu = type === "Présentiel" ? lieu : undefined;
    reunion.lien = type === "En ligne" ? lien : undefined;
    reunion.ordreDuJour = ordreDuJour;
    if (statut) reunion.statut = statut;

    await reunion.save();

    res.json({
      success: true,
      message: "Réunion modifiée avec succès",
      data: reunion,
    });
  } catch (error) {
    console.error("Erreur modification réunion :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};
  

export const supprimerReunion = async (req, res) => {
  try {
    const reunionId = req.params.id;
    const reunion = await Reunion.findOne({ _id: reunionId, encadrant: req.user.userId });
    if (!reunion) return res.status(404).json({ success: false, message: "Réunion introuvable" });

    await reunion.deleteOne();

    res.json({ success: true, message: "Réunion supprimée avec succès" });
  } catch (error) {
    console.error("Erreur suppression réunion :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};

export const getReunionsEtudiant = async (req, res) => {
  try {
    const etudiantId = req.user.userId;

    const etudiant = await User.findById(etudiantId);

    if (!etudiant || !etudiant.encadrant) {
      return res.status(404).json({
        success: false,
        message: "Aucun encadrant associé",
      });
    }

    const reunions = await Reunion.find({
      encadrant: etudiant.encadrant,
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: reunions,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};



