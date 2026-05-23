import express from "express";
import { enviarCaso, enviarCasoAudio } from "../controllers/EnviarCasos.js";
import { upload } from "../middleware/multer.js"; // ✅ IMPORTAR MULTER

const router = express.Router();

router.post("/enviar-caso", enviarCaso);
router.post("/enviar-caso-audio", upload.single("audio"), enviarCasoAudio);

export default router;
