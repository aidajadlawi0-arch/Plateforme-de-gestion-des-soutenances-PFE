import express from "express";
import { login } from "../controllers/userController.js";
// import { register } from "../controllers/userController.js"; // si tu veux le register

const router = express.Router();

router.post("/login", login);
// router.post("/register", register);

export default router;
