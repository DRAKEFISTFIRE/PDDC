import { Policia } from "../tabla-models/UsuariPolicia.js";

export const ficharEntrada = async (req, res) => {
  try {
    const { badge } = req.body;

    if (!badge) {
      return res.status(400).json({ message: "Código de placa requerido" });
    }

    const policia = await Policia.findOne({ badge });

    if (!policia) {
      return res.status(404).json({ message: "Policía no encontrado" });
    }

    if (policia.horaentrada) {
      return res.status(400).json({ message: "Ya has iniciado turno" });
    }

    policia.horaentrada = new Date();
    await policia.save();

    res.json({ message: "Turno iniciado correctamente" });
        // Otorgar puntos al ciudadano
    policia.puntos = (policia.puntos || 0) + 50;
    policia.xp = (policia.xp || 0) + 60;
    policia.nivel = Math.floor(policia.xp / 100) + 1;
    await policia.save();
  } catch (error) {
    res.status(500).json({ message: "Error al fichar entrada" });
  }
};
// controllers/Fichaje.js
export const estadoTurno = async (req, res) => {
  try {
    const { badge } = req.query;
    if (!badge) return res.status(400).json({ message: "Código de placa requerido" });

    const policia = await Policia.findOne({ badge });
    if (!policia) return res.status(404).json({ message: "Policía no encontrado" });

    // Comprueba explícitamente si horaentrada NO es null, undefined o vacío
    const enTurno = policia.horaentrada != null && policia.horaentrada !== "";
    res.json({ enTurno });
  } catch (err) {
    res.status(500).json({ message: "Error al comprobar turno" });
  }
};


// Fichar salida – vacía horaentrada
export const ficharSalida = async (req, res) => {
  try {
    const { badge } = req.body;
    if (!badge) return res.status(400).json({ message: "Código de placa requerido" });

    const policia = await Policia.findOne({ badge });
    if (!policia) return res.status(404).json({ message: "Policía no encontrado" });

    if (!policia.horaentrada) {
      return res.status(400).json({ message: "No hay turno iniciado" });
    }
    policia.puntos = (policia.puntos || 0) + 50;
    policia.xp = (policia.xp || 0) + 60;
    policia.nivel = Math.floor(policia.xp / 100) + 1;
    await policia.save();
    policia.horaentrada = null; // ⚠️ vaciamos la hora de entrada
    await policia.save();

    res.json({ message: "Turno finalizado correctamente" });
  } catch (err) {
    res.status(500).json({ message: "Error al fichar salida" });
  }
};
