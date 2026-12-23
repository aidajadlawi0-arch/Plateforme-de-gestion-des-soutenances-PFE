// controllers/authController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "79bd338fe093490897e5f7be1f7";

// =======================
// INSCRIPTION
// =======================
export const register = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      role,
      nom,
      prenom,
      telephone,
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
      username,
      email,
      password: hashedPassword,
      role,                 // OBLIGATOIRE
      nom,
      prenom,
      telephone,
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
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};