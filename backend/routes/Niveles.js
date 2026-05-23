import express from "express";
import { getNivelesMapa, completarNivelMapa } from "../controllers/Mapa2.js";
import { verificarToken } from "../middleware/auth.js";
import { Mapa2CompletarNivel1 } from "../controllers/Recompensas2.js"; // 👈 AÑADE ESTO

const router = express.Router();

// GET /api/niveles?mapa=2
router.get("/", getNivelesMapa);

// PATCH /api/niveles/:nivelId/completar
router.patch("/:nivelId/completar", verificarToken, completarNivelMapa);

// ✅ 👉 AÑADE ESTA RUTA
router.post("/mapa2/completar-nivel1", verificarToken, Mapa2CompletarNivel1);

export default router;