import { Ciudadano } from "../tabla-models/UsuariCiutada.js";
import { Policia } from "../tabla-models/UsuariPolicia.js";

// Obtener todos los ciudadanos
export const getCiudadanos = async (req, res) => {
  try {
    const ciudadanos = await Ciudadano.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({ ciudadanos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error obteniendo ciudadanos" });
  }
};

export const updateCiudadano = async (req, res) => {
  try {
    const id = req.params.id;

    delete req.body.password;

    const ciudadano = await Ciudadano.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    ).select("-password");

    if (!ciudadano)
      return res.status(404).json({ msg: "Ciudadano no encontrado" });

    // 👇 recompensa por actualización
    await sumarRecompensaPolicia(req.user?.id, 8, 3);

    res.json({
      ciudadano,
      recompensa: { xp: 8, puntos: 3 }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error actualizando ciudadano" });
  }
};

export const deleteCiudadano = async (req, res) => {
  try {
    await Ciudadano.findByIdAndDelete(req.params.id);

    // 👇 recompensa
    await sumarRecompensaPolicia(req.user?.id, 15, 6);

    res.json({
      msg: "Ciudadano eliminado correctamente",
      recompensa: { xp: 15, puntos: 6 }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error eliminando ciudadano" });
  }
};


export const marcarLeidos = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo } = req.body;

    if (!["denuncias", "antecedentesPenales"].includes(tipo)) {
      return res.status(400).json({ msg: "Tipo inválido" });
    }

    const ciudadano = await Ciudadano.findById(id);

    if (!ciudadano)
      return res.status(404).json({ msg: "Ciudadano no encontrado" });

    ciudadano[tipo] = ciudadano[tipo].map(item => ({
      ...item.toObject(),
      leido: true
    }));

    await ciudadano.save();

    // 👇 recompensa por revisión
    await sumarRecompensaPolicia(req.user?.id, 3, 1);

    res.json({
      ciudadano,
      recompensa: { xp: 3, puntos: 1 }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error marcando como leído" });
  }
};

const sumarRecompensaPolicia = async (userId, xp, puntos) => {
  if (!userId) return;
  await Policia.findByIdAndUpdate(userId, {
    $inc: { xp, puntos }
  });
};