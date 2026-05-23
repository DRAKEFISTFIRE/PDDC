import { Ciudadano } from "../tabla-models/UsuariCiutada.js";
import { Policia } from "../tabla-models/UsuariPolicia.js";

export const updateTramite = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo, index, datos } = req.body;

    const setPayload = {};
    for (const [key, value] of Object.entries(datos)) {
      setPayload[`FormularisTramit.${tipo}.${index}.${key}`] = value;
    }

    const ciudadano = await Ciudadano.findByIdAndUpdate(
      id,
      { $set: setPayload },
      { new: true, runValidators: false }
    );

    if (!ciudadano) return res.status(404).json({ error: "Ciudadano no encontrado" });

    await sumarRecompensaPolicia(req.user?.id, 10, 5);

    res.json({ ciudadano, recompensa: { xp: 10, puntos: 5 } });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error actualizando trámite" });
  }
};

export const deleteTramite = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo, index } = req.body;

    const ciudadano = await Ciudadano.findById(id);
    if (!ciudadano) return res.status(404).json({ error: "Ciudadano no encontrado" });

    ciudadano.FormularisTramit[tipo].splice(index, 1);

    const updated = await Ciudadano.findByIdAndUpdate(
      id,
      { $set: { [`FormularisTramit.${tipo}`]: ciudadano.FormularisTramit[tipo] } },
      { new: true, runValidators: false }
    );

    await sumarRecompensaPolicia(req.user?.id, 5, 2);

    res.json({ ciudadano: updated, recompensa: { xp: 5, puntos: 2 } });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error eliminando trámite" });
  }
};

export const cambiarEstadoTramite = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo, index, estado } = req.body;

    const ciudadano = await Ciudadano.findByIdAndUpdate(
      id,
      { $set: { [`FormularisTramit.${tipo}.${index}.estat`]: estado } },
      { new: true, runValidators: false }
    );

    if (!ciudadano) return res.status(404).json({ error: "Ciudadano no encontrado" });

    let xp = 0, puntos = 0;
    if (estado === "aprovat")       { xp = 20; puntos = 10; }
    else if (estado === "rebutjat") { xp = 5;  puntos = 2;  }
    else if (estado === "pendent")  { xp = 2;  puntos = 1;  }

    await sumarRecompensaPolicia(req.user?.id, xp, puntos);

    res.json({ ciudadano, recompensa: { xp, puntos } });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error cambiando estado" });
  }
};

const sumarRecompensaPolicia = async (userId, xp, puntos) => {
  if (!userId) return;
  await Policia.findByIdAndUpdate(userId, { $inc: { xp, puntos } });
};