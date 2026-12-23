// controllers/authController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

import mongoose from "mongoose";

const JWT_SECRET = process.env.JWT_SECRET || "79bd338fe093490897e5f7be1f7";

// =======================
// INSCRIPTION
// =======================
export const addUser = async (req, res) => {
  try {
    const {
     telephone,
      email,
      password,
      role,
      nom,
      prenom,
      
      departement
    } = req.body;

    // Vérification email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    // Hash mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Création utilisateur
    const newUser = new User({
      telephone,
      email,
      password: hashedPassword,
      role,                 // OBLIGATOIRE
      nom,
      prenom,
      
      departement
    });

    await newUser.save();

    // JWT
    const token = jwt.sign(
      { userId: newUser._id, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(201).json({
      message: "Utilisateur créé avec succès",
      token,
      user: {
        id: newUser._id,
       telephone: newUser.telephone,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// =======================
// CONNEXION
// =======================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // IMPORTANT: select("+password") car select:false
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(400).json({ message: "Email ou mot de passe invalide" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Email ou mot de passe invalide" });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Connexion réussie",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

/*export const addUser = async (req, res) => {
  try {
    const { username, email, password, role, nom, prenom, telephone, departement } = req.body;

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role,
      nom,
      prenom,
      telephone,
      departement
    });

    await newUser.save();

    res.status(201).json({
      message: "Utilisateur ajouté avec succès",
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};*/
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // Exclure les mots de passe
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

export const getEncadrants = async (req, res) => {
  try {
    const encadrants = await User.find({ role: "ENCADRANT" }).select("-password");
    res.status(200).json(encadrants);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

/**
 * DELETE user by ID
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si l'ID est valide
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.status(200).json({ message: "Utilisateur supprimé avec succès" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/* ============================
   UPDATE USER
============================ */
// MODIFIER UTILISATEUR
export const updateUser = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: "ID invalide" });

  try {
    // 🔹 On met à jour uniquement les champs autorisés
    const { nom, prenom, username,email,departement,role } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { nom, prenom,username, email, departement,role },
      { new: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "Utilisateur introuvable" });

    res.json({ message: "Utilisateur modifié avec succès", user: updatedUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
