import express from "express";
import { getUserMissions, actualizarPuntosXP } from "../controllers/MisionesController.js";

const router = express.Router();

router.get("/:usuarioId", getUserMissions);
router.post("/completar", actualizarPuntosXP);

export default router;
