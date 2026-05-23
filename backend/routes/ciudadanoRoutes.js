// backend/routes/ciudadanoRoutes.js
import express from "express";
import Ciudadano from "../tabla-models/UsuariCiutada.js";
import multer from "multer";
import path from "path";
import { getCiudadano, updateCiudadano } from "../controllers/PerfilCiudadano.js";
import { authMiddleware } from "../controllers/authMiddleware.js";
import { guardarTramite } from "../controllers/Tramites.js";
import { actualizarNivel } from "../controllers/nivelUsuario.js";


const router = express.Router();

// Middleware de Multer para subida de fotos
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const uploadMiddleware = multer({ storage });

// Rutas de login/registro (ya existentes)
import { registerCiudadano, loginCiudadano } from "../controllers/ciudadanoLogin.js";
router.post("/register", registerCiudadano);
router.post("/login", loginCiudadano);

// GET /api/ciudadano/:id
router.get("/:id", getCiudadano);
router.get("/:id", authMiddleware, getCiudadano);

// PUT /api/ciudadano/:id
router.put("/:id", uploadMiddleware.single("fotoPerfil"), updateCiudadano);
//router del tramit
router.put("/:id/tramite", async (req, res) => {
  const userId = req.params.id;
  const { tipoTramite, datosTramite } = req.body;

  if (!tipoTramite || !datosTramite) {
    return res.status(400).json({ error: "Falta tipoTramite o datosTramite" });
  }

  try {
    const ciudadanoActualizado = await guardarTramite(userId, tipoTramite, datosTramite);
    res.json(ciudadanoActualizado);
  } catch (err) {
    console.error("Error guardando trámite:", err);
    res.status(500).json({ error: err.message, detalles: err.errors });
  }
});


export default router;
