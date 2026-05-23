import { Policia } from "../tabla-models/UsuariPolicia.js";
import { actualizarLogros } from "./Logros.js";


// quan el policia pugi de nivell o obtingui un premi
// guardar notificació a la base de dades del policia

export const getNotificaciones = async (req, res) => {
  try {
    const policia = await Policia.findById(req.user.id);

    if (!policia) {
      return res.status(404).json({ msg: "No encontrado" });
    }

    const notificaciones = (policia.notificaciones || []).sort(
      (a, b) => new Date(b.fecha) - new Date(a.fecha)
    );

    res.json({ notificaciones });

  } catch (err) {
    console.error("Error getNotificaciones:", err);
    res.status(500).json({ error: "Error al obtener notificaciones" });
  }
};