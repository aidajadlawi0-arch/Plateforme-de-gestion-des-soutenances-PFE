// const mongoose = require("mongoose");

// const UserSchema = new mongoose.Schema({
//   nom: { type: String, required: true },
//   email: { type: String, required: true, unique: true },
//   password: { type: String, required: true },
//   role: { type: String, enum: ["admin", "etudiant"], required: true }
// });

// module.exports = mongoose.model("User", UserSchema);


import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
     
    nom: {
      type: String,
      required: false,
      trim: true
    },

    prenom: {
      type: String,
      required: false,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

  role: {
  type: String,
  enum: ["ETUDIANT", "ENCADRANT", "ADMIN"],
  required: true,
  default: "ETUDIANT"
},

    // 🔹 Peut aussi être jury
    estJury: {
      type: Boolean,
      default: false
    },

    // ======== ETUDIANT ========
    sujet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sujet"
    },

    // ======== ENCADRANT ========
    etudiantsEncadres: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    departement: {
      type: String
    },

    telephone: {
      type: String
    },
    encadrant: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User", // ou Enseignant selon ton projet
  default: null
},


    actif: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;