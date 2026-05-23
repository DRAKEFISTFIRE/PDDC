// controllers/PoliciaMe.js
import { Policia } from "../tabla-models/UsuariPolicia.js";
import { actualizarLogros } from "./Logros.js"; // 👈 IMPORTANTE

export const getPoliciaMe = async (req, res) => {
  try {
    const policia = await Policia.findById(req.user.id).select("-password");

    if (!policia) {
      return res.status(404).json({ message: "Policía no encontrado" });
    }

    // 🔥 recalcular logros SIEMPRE
    const logros = await actualizarLogros(policia._id);

    res.json({
      ...policia.toObject(),

      // 🔥 sobrescribimos con datos actualizados
      titulos: logros?.titulos || [],
      medallas: logros?.medallas || [],
      medallasFull: logros?.medallasFull || [], // 👈 CLAVE
    });

  } catch (error) {
    console.error("Error en getPoliciaMe:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
};