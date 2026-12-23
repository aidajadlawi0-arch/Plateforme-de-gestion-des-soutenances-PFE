import express from "express";
import {
  addUser,
  getUsers,
  getEncadrants,
  deleteUser,
  updateUser
} from "../controllers/userController.js";

const router = express.Router();

router.post("/adduser", addUser);
router.get("/users", getUsers);
router.get("/encadrants", getEncadrants);
router.delete("/users/:id", deleteUser);
router.put("/:id", updateUser);

export default router;
