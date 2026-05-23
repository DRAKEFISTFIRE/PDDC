import { NivelMapa } from "../tabla-models/Niveles.js";

export const getNivelesMapa = async (req, res) => {
  try {
    const mapaNum = Number(req.query.mapa);

    if (req.query.mapa === undefined) {
      return res.status(400).json({ error: "El parámetro 'mapa' es obligatorio" });
    }

    if (isNaN(mapaNum)) {
      return res.status(400).json({ error: "mapa debe ser un número" });
    }

    const niveles = await NivelMapa.find({
  mapa: mapaNum
}).sort({ nivel: 1 });

    return res.json(niveles);

  } catch (err) {
    console.error("Error obteniendo niveles del mapa:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

export const completarNivelMapa = async (req, res) => {
  try {
    const { nivelId } = req.params;

    const nivel = await NivelMapa.findByIdAndUpdate(
      nivelId,
      { completado: true },
      { new: true }
    );

    if (!nivel) {
      return res.status(404).json({ error: "Nivel no encontrado" });
    }

    res.json({ ok: true, nivel });

  } catch (err) {
    console.error("Error completando nivel:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};