import { Policia } from "../tabla-models/UsuariPolicia.js";
import express from "express";
import multer from "multer";
import { sendPoliceForm } from "../controllers/MailerPolicia.js";
import { uploadPoliceFiles, uploadFotoPerfil } from "../middleware/uploadPolice.js";
import { loginPolicia } from "../controllers/policiaLogin.js";
import { ficharEntrada, estadoTurno, ficharSalida } from "../controllers/Fichaje.js";
import { getRanking } from "../controllers/Ranking.js";
import { getPoliciaMe } from "../controllers/DatosPoliciaHome.js";
import { completarNivel, completarNivel2, completarNivel3, completarNivel4 } from "../controllers/Recompensas.js";
import { Mapa2CompletarNivel1 } from "../controllers/Recompensas2.js";
import { verificarToken } from "../middleware/auth.js";
import { actualizarLogros, actualizarRacha } from "../controllers/Logros.js";
import { getPolicia, updatePolicia } from "../controllers/PerfilPolicia.js";
import { repartirCasosGlobal } from "../controllers/RepartirCasos.js";
import { getMisCasos, obtenerCasos } from "../controllers/CasosPolicia.js";
import { getNotificaciones } from "../controllers/Notificaciones.js";
import { getMisiones } from "../controllers/PolisMisiones.js";
import { actualizarCaso, eliminarCaso } from "../controllers/GestionCasos.js";
import { getCiudadanos, updateCiudadano, deleteCiudadano, marcarLeidos } from "../controllers/GestionCiudadanos.js";
import { updateTramite, deleteTramite, cambiarEstadoTramite } from "../controllers/GestionTramites.js";
import { setPatrullasActivas} from "../controllers/Patrullas.js"

// ✅ multer con disco para guardar la foto de perfil
const uploadFoto = multer({ dest: "backend/uploads/" });

const router = express.Router();
// Registro policía
router.post("/policia", uploadPoliceFiles, sendPoliceForm);

// Auth
router.post("/login", loginPolicia);

// Fichaje
router.post("/fichar", ficharEntrada);
router.post("/fichar-salida", ficharSalida);
router.get("/estado", estadoTurno);

// Datos usuario
router.get("/me", verificarToken, getPoliciaMe);

// Ranking
router.get("/ranking", getRanking);

// Niveles
router.post("/completar-nivel", verificarToken, completarNivel);
router.post("/completar-nivel-2", verificarToken, completarNivel2);
router.post("/completar-nivel-3", verificarToken, completarNivel3);
router.post("/completar-nivel-4", verificarToken, completarNivel4);

// Racha
router.post("/actualizar-racha", verificarToken, actualizarRacha);

// Logros
router.post("/recalcular-logros", verificarToken, async (req, res) => {
  const resultado = await actualizarLogros(req.user.id);
  res.json(resultado);
});
// asignar casos a los policias
router.post("/repartir-casos-global", verificarToken, async (req, res) => {
  try {
    const resultado = await repartirCasosGlobal();
    res.json(resultado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error repartiendo casos" });
  }
});

router.get("/mis-casos", verificarToken, getMisCasos);
router.get("/casos", verificarToken, obtenerCasos);
router.put("/casos/:id", verificarToken, actualizarCaso);
router.delete("/casos/:id", verificarToken, eliminarCaso);
router.get("/ciudadanos", verificarToken, getCiudadanos);
router.put("/ciudadanos/:id", verificarToken, updateCiudadano);
router.delete("/ciudadanos/:id", verificarToken, deleteCiudadano);
router.put("/ciudadanos/:id/marcar-leidos", marcarLeidos);
router.put("/tramites/:id", verificarToken, updateTramite);
router.delete("/tramites/:id", verificarToken, deleteTramite);
router.patch("/tramites/:id/estado", verificarToken, cambiarEstadoTramite);

router.get("/mis-notificaciones", verificarToken, getNotificaciones);
router.get("/patrullas-activas", verificarToken, setPatrullasActivas);

router.put("/notificaciones/:notifId/leer", verificarToken, async (req, res) => {
  try {
    await Policia.updateOne(
      { _id: req.user.id, "notificaciones._id": req.params.notifId },
      { $set: { "notificaciones.$.leido": true } }
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put("/notificaciones/leer-todas", verificarToken, async (req, res) => {
  try {
    await Policia.updateOne(
      { _id: req.user.id },
      { $set: { "notificaciones.$[].leido": true } }
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get("/getMisiones", verificarToken, getMisiones);

router.get("/:id", verificarToken, getPolicia);
router.put("/:id", verificarToken, uploadFotoPerfil.single("fotoPerfil"), updatePolicia);




export default router;