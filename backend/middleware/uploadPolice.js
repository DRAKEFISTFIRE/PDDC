import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// ── Memoria → para enviar por email (registro) ──────────────────
const memoryStorage = multer.memoryStorage();

export const uploadPoliceFiles = multer({
  storage: memoryStorage,
}).fields([
  { name: "dniPhoto",   maxCount: 1 },
  { name: "badgePhoto", maxCount: 1 },
]);

// ── Disco → para guardar foto de perfil ─────────────────────────
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    // ✅ Ruta absoluta: backend/uploads/
    const dir = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `perfil-${req.params.id}-${Date.now()}${ext}`);
  },
});

export const uploadFotoPerfil = multer({ storage: diskStorage });