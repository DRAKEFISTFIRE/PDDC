import { Caso } from "../tabla-models/Casos.js";
import { Ciudadano } from "../tabla-models/UsuariCiutada.js";

export const enviarCaso = async (req, res) => {
  try {
    const { userId, titulo, descripcion, tipo, prioridad, ubicacion, geoData, victimas } = req.body;

    if (!userId) return res.status(400).json({ ok: false, message: "Falta userId" });

    const ciudadano = await Ciudadano.findById(userId);
    if (!ciudadano) return res.status(404).json({ ok: false, message: "Usuario no encontrado" });

    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || "desconocida";

    const nuevoCaso = new Caso({
      titulo,
      descripcion: descripcion || "",
      tipo,
      prioridad: prioridad || "Media",
      ubicacion: ubicacion || "",
      // Si geoData ja és objecte, no fer JSON.parse
      geoData: typeof geoData === "string" ? JSON.parse(geoData) : geoData || null,
      // Victimas: mateix, suport a array o string
      victimas: typeof victimas === "string" ? JSON.parse(victimas) : victimas || [],
      creador: userId,
      ip,
    });

    await nuevoCaso.save();

    // Otorgar puntos al ciudadano
    ciudadano.puntos = (ciudadano.puntos || 0) + 50;
    ciudadano.xp = (ciudadano.xp || 0) + 60;
    ciudadano.nivel = Math.floor(ciudadano.xp / 100) + 1;
    await ciudadano.save();

    res.status(201).json({
      ok: true,
      message: "Caso registrado correctamente",
      caso: nuevoCaso,
    });

  } catch (err) {
    console.error("Error creando caso:", err);
    res.status(500).json({ ok: false, message: "Error interno del servidor", error: err.message });
  }
};

export const enviarCasoAudio = async (req, res) => {
  try {
    const { userId, titulo, descripcion, tipo, prioridad, ubicacion, geoData, victimas } = req.body;

    if (!userId) return res.status(400).json({ ok: false, message: "Falta userId" });

    const ciudadano = await Ciudadano.findById(userId);
    if (!ciudadano) return res.status(404).json({ ok: false, message: "Usuario no encontrado" });

    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || "desconocida";

    const nuevoCaso = new Caso({
      titulo,
      descripcion: descripcion || "",
      tipo,
      prioridad: prioridad || "Media",
      ubicacion: ubicacion || "",
      geoData: typeof geoData === "string" ? JSON.parse(geoData) : geoData || null,
      victimas: typeof victimas === "string" ? JSON.parse(victimas) : victimas || [],
      audio: req.file ? req.file.filename : undefined,
      creador: userId,
      ip,
    });

    await nuevoCaso.save();

    // Otorgar puntos al ciudadano
    ciudadano.puntos = (ciudadano.puntos || 0) + 50;
    ciudadano.xp = (ciudadano.xp || 0) + 60;
    ciudadano.nivel = Math.floor(ciudadano.xp / 100) + 1;
    await ciudadano.save();

    res.status(201).json({
      ok: true,
      message: "Caso registrado correctamente (audio)",
      caso: nuevoCaso,
    });

  } catch (err) {
    console.error("Error creando caso con audio:", err);
    res.status(500).json({ ok: false, message: "Error interno del servidor", error: err.message });
  }
};
