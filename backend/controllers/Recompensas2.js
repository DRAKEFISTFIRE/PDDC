import { Policia } from "../tabla-models/UsuariPolicia.js"; 
import NivelMapa from "../tabla-models/Niveles.js";


export const Mapa2CompletarNivel1 = async (req, res) => {
  try {
    const userId = req.user.id;
    const { nivel, estrellas = 0 } = req.body; // ejemplo: sistema por estrellas

    const policia = await Policia.findById(userId);

    if (!policia) {
      return res.status(404).json({
        error: "Policia no encontrado"
      });
    }

    if (!policia.nivelesMapa2) policia.nivelesMapa2 = [];

    const yaCompletado = policia.nivelesMapa2.includes(1);

    let puntosGanados = 0;
    let xpGanado = 0;
    let tituloObtenido = null;

    if (!yaCompletado) {

      puntosGanados = 150;
      xpGanado = 200;

      if (estrellas === 3) {
        puntosGanados += 150;
        xpGanado += 150;
      } else if (estrellas === 2) {
        puntosGanados += 100;
        xpGanado += 100;
      }

      policia.puntos += puntosGanados;
      policia.xp += xpGanado;

      policia.nivelesMapa2.push(1);

      tituloObtenido = "🗺️ Explorador Novato";

      if (!policia.titulos) policia.titulos = [];

      if (!policia.titulos.includes(tituloObtenido)) {
        policia.titulos.push(tituloObtenido);
      }
    }

    await policia.save();

    res.json({
      nivel: 1,
      mapa: 2,
      puntosGanados,
      xpGanado,
      tituloObtenido,
      puntosTotales: policia.puntos,
      xpTotales: policia.xp
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Error completar nivel 1 del mapa 2"
    });
  }
};