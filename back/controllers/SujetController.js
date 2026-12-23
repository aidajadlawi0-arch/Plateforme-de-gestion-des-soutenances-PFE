//const Sujet = require("../models/Sujet");

// controllers/SujetController.js
import Sujet from "../models/Sujet.js";
import mongoose from "mongoose";

// controllers/sujetController.js
//import mongoose from 'mongoose';
//import Sujet from '../models/Sujet.js';

// Ajouter un sujet (proposé par un étudiant connecté)


// Ajouter un sujet (proposé par un étudiant connecté)
export const ajouterSujet = async (req, res) => {
  try {
    const {
      titre,
      description,
      domaine,
     
      dureeMois,
      niveauRequis,
      type = 'PFE',
    } = req.body;

    const etudiantId = req.user.userId; // ID de l'étudiant connecté

    // Validation minimale
    if (!titre || !description || !domaine || !dureeMois || !niveauRequis) {
      return res.status(400).json({
        success: false,
        message: 'Les champs titre, description, domaine, dureeMois et niveauRequis sont obligatoires',
      });
    }

    // 1️⃣ Vérifier si l'étudiant a déjà un sujet accepté
    const sujetAccepte = await Sujet.findOne({ etudiant: etudiantId, statut: "Accepté" });
    if (sujetAccepte) {
      return res.status(400).json({
        success: false,
        message: "Vous avez déjà un sujet accepté. Vous ne pouvez pas proposer un autre projet.",
      });
    }

    // 2️⃣ Vérifier si l'étudiant a déjà un sujet en attente ou proposé (non refusé)
    const sujetEnAttente = await Sujet.findOne({ 
      etudiant: etudiantId, 
      statut: { $in: ["Proposé", "En attente"] } // selon tes statuts exacts
    });

    if (sujetEnAttente) {
      return res.status(400).json({
        success: false,
        message: "Vous avez déjà un sujet en attente de validation. Vous ne pouvez pas proposer un nouveau sujet.",
      });
    }

    // 3️⃣ Création du nouveau sujet
    const nouveauSujet = new Sujet({
      etudiant: etudiantId,
      titre: titre.trim(),
      description: description.trim(),
      domaine,
      
      dureeMois: Number(dureeMois),
      niveauRequis,
      type,
      statut: 'Proposé', // valeur par défaut
    });

    await nouveauSujet.save();

    // Optionnel : renvoyer le sujet avec infos étudiant
    const sujetPopule = await Sujet.findById(nouveauSujet._id)
      .populate('etudiant', 'username email nom prenom');

    res.status(201).json({
      success: true,
      message: 'Sujet proposé avec succès',
      sujet: sujetPopule,
    });

  } catch (error) {
    console.error('Erreur ajouterSujet :', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création du sujet',
    });
  }
};

// Récupérer tous les sujets
export const getSujets = async (req, res) => {
  try {
    const sujets = await Sujet.find();
    
    res.json(sujets);
  } catch (error) {
    console.error("Erreur lors du chargement des sujets :", error);
    res.status(500).json({ message: "❌ Erreur lors du chargement des sujets" });
  }
};

// Récupérer un sujet par ID (ou par étudiant si nécessaire)
//export const getSujetByEtudiant = async (req, res) => {
  //try {
    //const etudiantId = req.params.id;
    //const sujet = await Sujet.findOne({ _id: etudiantId });
    //if (!sujet) return res.status(404).json({ message: "Aucun projet trouvé pour cet étudiant." });
   // res.json(sujet);
 // } catch (err) {
  //  console.error(err);
    //res.status(500).json({ message: "Erreur serveur" });
  //
//};

// Mettre à jour le statut d'un sujet
export const mettreAJourStatut = async (req, res) => {
  const { id } = req.params;
  const { statut } = req.body;

  try {
    const sujet = await Sujet.findByIdAndUpdate(id, { statut }, { new: true });
    if (!sujet) return res.status(404).json({ message: "Sujet non trouvé" });
    res.json(sujet);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer uniquement les sujets acceptés
export const getSujetsAcceptes = async (req, res) => {
  try {
    const sujetsAcceptes = await Sujet.find({ statut: "Accepté" })
      .populate("etudiant", "prenom nom email"); // On récupère prénom, nom et email
    res.json(sujetsAcceptes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Récupérer le(s) sujet(s) d'un étudiant par email
export const getSujetStatut = async (req, res) => {
  try {
    const emailEtudiant = req.params.email;
    const sujet = await Sujet.findOne({ emailEtudiant });
    if (!sujet) return res.status(404).json({ message: "Aucun sujet trouvé" });
    res.json(sujet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Affecter un encadrant à un sujet
export const affecterEncadrant = async (req, res) => {
  const { id } = req.params;
  const { encadrant } = req.body;

  try {
    const sujet = await Sujet.findByIdAndUpdate(id, { encadrant }, { new: true });
    res.json(sujet);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};
/*export const getSujetByEtudiant = async (req, res) => {

  try {
    const etudiantId = req.params.id;
       console.log("ID reçu :", etudiantId);
    const sujet = await Sujet.findOne({ etudiant: etudiantId });

    if (!sujet) {
      return res.status(404).json({ message: "Aucun projet trouvé pour cet étudiant." });
    }

    res.json(sujet);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};*/
// ────────────── GET : Récupérer un sujet par ID ──────────────
/*export const getSujetById = async (req, res) => {
  try {
    const sujet = await Sujet.findOne({ _id: req.params.id, etudiant: req.user.id });
    if (!sujet) return res.status(404).json({ message: "Sujet non trouvé" });

    res.json({ sujet });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la récupération du sujet" });
  }
};*/
// Récupérer le projet de l'étudiant connecté (1 seul projet autorisé)
// Récupérer le dernier projet
export const getMonSujet = async (req, res) => {
  try {
    const etudiantId = req.user.userId;

    const sujet = await Sujet.findOne({ etudiant: etudiantId })
      .sort({ createdAt: -1 })
      .populate("etudiant", "prenom nom email")
      .populate("encadrant", "nom prenom email");

    if (!sujet) {
      return res.status(404).json({ message: "Vous n'avez pas encore proposé de projet." });
    }

    res.json({ sujet });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur lors de l'accès au projet." });
  }
};