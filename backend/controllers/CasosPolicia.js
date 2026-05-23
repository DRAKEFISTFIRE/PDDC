import { Caso } from "../tabla-models/Casos.js";
import { Policia } from "../tabla-models/UsuariPolicia.js";


export const getMisCasos = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Obtener policía
    const policia = await Policia.findById(userId).select("casos");

    if (!policia) {
      return res.status(404).json({ error: "Policía no encontrado" });
    }

    // 2. Buscar casos cuyos _id estén en el array
    const casos = await Caso.find({
      _id: { $in: policia.casos }
    });

    res.json({ casos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo casos" });
  }
};

export const obtenerCasos = async (req, res) => {
    try {
        const casos = await Caso.find();
        res.json({ casos });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error obteniendo casos" });
    }
}