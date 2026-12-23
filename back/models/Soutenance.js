import mongoose from 'mongoose';

const soutenanceSchema = new mongoose.Schema(
  {
    sujet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sujet",
      required: [true, "Le sujet est obligatoire"]
    },
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'étudiant est obligatoire"]
    },
    encadrant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'encadrant est obligatoire"]
    },
    jury: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    date: {
      type: Date,
      required: [true, "La date est obligatoire"]
    },
    heureDebut: {
      type: String, // format "HH:mm"
      required: [true, "L'heure de début est obligatoire"]
    },
    heureFin: {
      type: String, // format "HH:mm"
      required: [true, "L'heure de fin est obligatoire"]
    },
    salle: {
      type: String,
      required: [true, "La salle est obligatoire"]
    },
    statut: {
      type: String,
      enum: ["PLANIFIEE", "TERMINEE", "ANNULEE"],
      default: "PLANIFIEE"
    }
  },
  { timestamps: true } // createdAt et updatedAt automatiques
);

export default mongoose.model("Soutenance", soutenanceSchema);