import express from "express";
import { generarURLyCodigo, verificarCodigo } from "../controllers/RecuperarPass.js";

const router = express.Router();

router.post("/generar", generarURLyCodigo);    // Enviar correo y generar URL/código
router.post("/verificar", verificarCodigo);    // Verificar código y cambiar password

export default router;

