import { Policia } from "../tabla-models/UsuariPolicia.js";

export const getMisiones = async (req, res) => {
  try {
    const policia = await Policia.findById(req.user.id);

    if (!policia) {
      return res.status(404).json({ msg: "No encontrado" });
    }

    const nivel = policia.nivel || 0;
    const xpActual = policia.xp || 0;
    const puntosActuales = policia.puntos || 0;

    const racha = policia.racha || 0;
    const casos = policia.casos?.length || 0;
    const notifs = policia.notificaciones?.length || 0;

    const misionesPrevias = policia.misiones || [];

    let xpGanado = 0;
    let puntosGanados = 0;
    let cambios = false;

    const misionesActualizadas = misionesPrevias.map((m) => {
      let progreso = 0;
      let completada = false;

      const objetivo = m.objetivo || 1;

      switch (m.tipo) {

        case "nivel":
          progreso = (nivel / objetivo) * 100;
          completada = nivel >= objetivo;
          break;

        case "casos":
          progreso = (casos / objetivo) * 100;
          completada = casos >= objetivo;
          break;

        case "racha":
          progreso = (racha / objetivo) * 100;
          completada = racha >= objetivo;
          break;

        case "notificaciones":
          progreso = (notifs / objetivo) * 100;
          completada = notifs >= objetivo;
          break;

        case "perfil":
          let campos = 0;
          if (policia.nombre) campos++;
          if (policia.apellido) campos++;
          if (policia.telefono) campos++;
          if (policia.direccion) campos++;

          progreso = (campos / objetivo) * 100;
          completada = campos >= objetivo;
          break;

        case "inicio":
          progreso = 100;
          completada = true;
          break;

        default:
          progreso = 0;
          completada = false;
      }

      progreso = Math.max(0, Math.min(100, progreso));

      const nueva = {
        ...m,
        progreso: Math.round(progreso),
        completada
      };

      // =========================
      // 🔥 FIX REAL RECOMPENSAS
      // =========================
      const previa = misionesPrevias.find(x => x.key === m.key);

      const antes = previa?.completada || false;
      const ahora = completada;

      if (!antes && ahora) {
        xpGanado += m.xp || 0;
        puntosGanados += m.puntos || 0;
        cambios = true;
      }

      return nueva;
    });

    // =========================
    // 💾 SOLO GUARDAR SI CAMBIA
    // =========================
    if (cambios) {
      await Policia.findByIdAndUpdate(req.user.id, {
        misiones: misionesActualizadas,
        xp: xpActual + xpGanado,
        puntos: puntosActuales + puntosGanados
      });
    }

    return res.json({
      misiones: misionesActualizadas,
      rewards: {
        xpGanado,
        puntosGanados
      },
      stats: {
        nivel,
        xp: xpActual + xpGanado,
        puntos: puntosActuales + puntosGanados,
        racha,
        casos,
        notificaciones: notifs
      }
    });

  } catch (err) {
    console.error("Error en getMisiones:", err);
    return res.status(500).json({ error: "Error al obtener misiones" });
  }
};