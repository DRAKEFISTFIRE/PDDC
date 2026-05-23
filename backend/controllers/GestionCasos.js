import { Caso } from "../tabla-models/Casos.js";
import { Policia } from "../tabla-models/UsuariPolicia.js";



export const actualizarCaso = async (req, res) => {
  try {
    const caso = await Caso.findById(req.params.id);
    if (!caso) return res.status(404).json({ msg: "Caso no encontrado" });

    Object.assign(caso, req.body);

    caso.historial.push({
      accion: "Actualización de datos",
      fecha: new Date()
    });

    const actualizado = await caso.save();

    await sumarRecompensaPolicia(req.user?.id, 12, 4);

    res.json({
      caso: actualizado,
      recompensa: { xp: 12, puntos: 4 }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al actualizar" });
  }
};


export const eliminarCaso = async (req, res) => {
  try {
    await Caso.findByIdAndDelete(req.params.id);

    await sumarRecompensaPolicia(req.user?.id, 20, 8);

    res.json({
      msg: "Caso eliminado correctamente",
      recompensa: { xp: 20, puntos: 8 }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al eliminar caso" });
  }
};

const sumarRecompensaPolicia = async (userId, xp, puntos) => {
  if (!userId) return;

  await Policia.findByIdAndUpdate(userId, {
    $inc: { xp, puntos }
  });
};