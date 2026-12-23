import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

// Config env
dotenv.config();

import sujetRoutes from "./routes/sujetRoutes.js";
//import registreRoutes from "./routes/registreRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/auth.js"; // si ton auth.js est aussi en ES Modules
import affectationRoutes from "./routes/affectationRoutes.js";
import soutenanceRoutes from "./routes/soutenanceRoutes.js";
import encadrantRoutes from "./routes/encadrantRoutes.js"
import reunionRoutes from "./routes/reunionRoutes.js"


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connexion MongoDB
mongoose
  .connect(process.env.MONGO_URI || "mongodb+srv://raniadhahri2000_db_user:4kgyuGthO4ufd0Hu@cluster0.bggbon0.mongodb.net/?appName=Cluster0")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/sujets", sujetRoutes);
app.use("/api", affectationRoutes);
app.use("/api", soutenanceRoutes);
app.use("/api/encadrant", encadrantRoutes);
app.use("/api/reunions", reunionRoutes);


//app.use("/api/registreRoutes", registreRoutes);
app.use("/api/users", userRoutes);

// Lancement serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
