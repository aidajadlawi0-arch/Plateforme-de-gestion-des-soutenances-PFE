import mongoose from "mongoose";

const reunionSchema = new mongoose.Schema(
  {
   
    encadrant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    
    date: {
      type: Date,
      required: true,
    },
    duree: {
      type: Number, // en minutes
    },
    type: {
      type: String,
      enum: ["Présentiel", "En ligne"],
      required: true,
    },
    lieu: String,
    lien: String,
    ordreDuJour: String,
    compteRendu: String,
    statut: {
      type: String,
      enum: ["Planifiée", "Effectuée", "Annulée"],
      default: "Planifiée",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Reunion", reunionSchema);
