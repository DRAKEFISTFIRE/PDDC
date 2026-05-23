import { Ciudadano } from "../tabla-models/UsuariCiutada.js";

// Misiones base para todos los usuarios
const misionesBase = [
  { id: 4, key: "tresTramites", descripcion: "Completa almenys 3 tràmits", puntos: 40, xp: 40, progreso: 0, completada: false },
  { id: 5, key: "nivel5", descripcion: "Arriba al nivell 5", puntos: 50, xp: 50, progreso: 60, completada: false },
  { id: 6, key: "denuncia", descripcion: "Envia una denúncia correctament", puntos: 20, xp: 20, progreso: 0, completada: false },
  { id: 7, key: "nivel12", descripcion: "Arriba al nivell 12", puntos: 100, xp: 100, progreso: 0, completada: false }
];

export const getUserMissions = async (req, res) => {
  const { usuarioId } = req.params;

  try {
    const usuario = await Ciudadano.findById(usuarioId);
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });

    if (!usuario.misiones || usuario.misiones.length === 0) {
      usuario.misiones = misionesBase;
    }

    const huboCambios = recalcularMisiones(usuario);
    if (huboCambios) await usuario.save();

    res.json(usuario.misiones);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener misiones" });
  }
};

// POST: completar misión
export const actualizarPuntosXP = async (req, res) => {
  try {
    const { usuarioId, missionKey } = req.body;
    const usuario = await Ciudadano.findById(usuarioId);

    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });

    const mission = usuario.misiones.find(m => m.key === missionKey);
    if (!mission) return res.status(404).json({ error: "Misión no encontrada" });

    if (!mission.completada) {
      mission.completada = true;
      mission.progreso = 100;
      mission.updatedAt = new Date();

      usuario.puntos += mission.puntos;
      usuario.xp += mission.xp;
      usuario.nivel = Math.floor(usuario.xp / 100) + 1;

      await usuario.save();
    }

    res.json({ mensaje: "Misión completada y puntos/XP actualizados", mission, usuario });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error actualizando misión" });
  }
};
export const recalcularMisiones = (usuario) => {
  usuario.misiones.forEach(m => {
    if (m.completada) return;

    switch (m.key) {
      case "tresTramites": {
        const totalTramites = Object.values(usuario.FormularisTramit || {})
          .reduce((acc, arr) => acc + (arr?.length || 0), 0);

        m.progreso = Math.min(Math.round((totalTramites / 3) * 20), 100);
        break;
      }

      case "nivel5":
        m.progreso = Math.min(Math.round((usuario.nivel / 5) * 30), 100);
        break;

      case "nivel12":
        m.progreso = Math.min(Math.round((usuario.nivel / 12) * 30), 100);
        break;

      case "denuncia":
        m.progreso =
          usuario.FormularisTramit?.denunciasEnviadas?.length > 0 ? 50 : 0;
        break;
    }
  });
};
