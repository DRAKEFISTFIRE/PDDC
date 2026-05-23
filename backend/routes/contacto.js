import express from "express";
import { EnviarContacto } from "../controllers/contacto.js";

const router = express.Router();

router.post("/contacto", EnviarContacto);

export default router;
