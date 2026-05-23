import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import nodemailer from "nodemailer"; // <-- Afegit
import { Policia } from "./tabla-models/Policia.js";
import bcrypt from "bcrypt";
import { fileURLToPath } from "url";
import path from "path";

// Rutes
import misionsRoutes from "./routes/misionsRoutes.js";
import recuperarRoutes from './routes/RecuperarPass.js';
import ciudadanoRoutes from "./routes/ciudadanoRoutes.js";
import policiaRoutes from "./routes/PoliciaRoutes.js";
import enviarCasosRouter from "./routes/EnviarCasos.js";
import contactoRoutes from "./routes/contacto.js";
import { authMiddleware } from "./controllers/authMiddleware.js";
import tiendaRoutes from "./routes/Tienda.js";
import { repartirCasosGlobal } from "./controllers/RepartirCasos.js";
import nivelesRouter from "./routes/Niveles.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Connexió a MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connectat a MongoDB"))
  .catch((err) =>    console.error("❌ Error connectant a MongoDB:", err));

// Ruta test
app.get("/", (req, res) => res.send("Servidor PDDC en funcionament 🚀"));

// Rutes
app.use("/api", contactoRoutes);
app.use("/api/ciudadano", ciudadanoRoutes);
app.use("/api/policia", policiaRoutes);
app.use('/api/recuperar', recuperarRoutes);
app.use("/api", enviarCasosRouter); 
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/api/misiones", misionsRoutes);
app.use("/api/tienda", tiendaRoutes);
app.use("/api/policia/me", authMiddleware, policiaRoutes);
app.use("/api/niveles", nivelesRouter);

// ---- Enviar correu quan el servidor s'inicia ----
app.listen(PORT, async () => {
  console.log(`🔥 Servidor actiu al port ${PORT}`);
  await repartirCasosGlobal();

});
