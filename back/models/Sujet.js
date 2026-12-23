// models/Sujet.js
import mongoose from 'mongoose';

const sujetSchema = new mongoose.Schema({
  etudiant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  titre: {
    type: String,
    required: true,
    trim: true,
    
  },
  description: {
    type: String,
    required: true,
   
  },

  // ─── Champs utiles / fréquents dans un projet PFE ───────────────────────
  domaine: {
    type: String,
    
    required: true,
  },
  
  
  dureeMois: {
    type: Number,
    min: 3,
    max: 12,
    required: true,
  },
  niveauRequis: {
    type: String,
    enum: ['Licence 3', 'Master 1', 'Master 2'],
    required: true,
  },
  type: {
    type: String,
    enum: ['PFE', 'PFA', 'Stage d\'été', 'Autre'],
    default: 'PFE',
  },
  statut: {
    type: String,
    enum: ['Proposé', 'En attente', 'Validé', 'Refusé', 'En cours', 'Terminé','Accepté'],
    default: 'Proposé',
  },
  dateProposition: {
    type: Date,
    default: Date.now,
  },
  // Si tu veux assigner un encadrant plus tard
  encadrant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
}, {
  timestamps: true, // createdAt, updatedAt automatiques
});

export default mongoose.model('Sujet', sujetSchema);