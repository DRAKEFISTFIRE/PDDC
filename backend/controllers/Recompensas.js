import { Policia } from "../tabla-models/UsuariPolicia.js";

export const completarNivel = async (req, res) => {

  try {

    const userId = req.user.id;

    const {

      nivel,

      decisionesTotales,

      decisionesCorrectas

    } = req.body;


    const policia = await Policia.findById(userId);


    if (!policia)
      return res.status(404).json({
        error: "Policia no encontrado"
      });


    // comprobar completado

    const nivelCompletado =
      decisionesCorrectas === decisionesTotales;



    let puntosGanados = 0;
    let xpGanado = 0;



    if (nivelCompletado) {

      if (!policia.nivelesCompletados)
        policia.nivelesCompletados = [];


      if (!policia.nivelesCompletados.includes(nivel)) {


        if (nivel === 1) {

          puntosGanados = 50;
          xpGanado = 100;

        }


        policia.puntos += puntosGanados;
        policia.xp += xpGanado;


        policia.nivelesCompletados.push(nivel);

      }

    }



    // guardar estadisticas

    if (!policia.estadisticas)
      policia.estadisticas = [];


    policia.estadisticas.push({

      nivel,

      decisionesTotales,

      decisionesCorrectas,

      completado: nivelCompletado,

      fecha: new Date()

    });



    await policia.save();



    res.json({

      nivel,

      nivelCompletado,

      decisionesTotales,

      decisionesCorrectas,

      puntosGanados,

      xpGanado,

      puntosTotales: policia.puntos,

      xpTotales: policia.xp

    });

  }

  catch (err) {

    res.status(500).json(err);

  }

};

// ----------------------------
// COMPLETAR NIVEL 2 PASAPALABRA
// ----------------------------

export const completarNivel2 = async (req, res) => {

  try {

    const userId = req.user.id;

    const {

      nivel,

      decisionesTotales,

      decisionesCorrectas,

      tiempoSegundos

    } = req.body;


    const policia = await Policia.findById(userId);


    if (!policia)
      return res.status(404).json({
        error: "Policia no encontrado"
      });


    const nivelCompletado =
      decisionesCorrectas === decisionesTotales;


    let puntosGanados = 0;
    let xpGanado = 0;


    if (nivelCompletado) {


      if (!policia.nivelesCompletados)
        policia.nivelesCompletados = [];


      if (!policia.nivelesCompletados.includes(2)) {


        // recompensa base

        puntosGanados = 200;
        xpGanado = 300;


        // bonus velocidad

        if (tiempoSegundos <= 60) {

          puntosGanados += 200;
          xpGanado += 200;

        }

        else if (tiempoSegundos <= 120) {

          puntosGanados += 150;
          xpGanado += 150;

        }

        else if (tiempoSegundos <= 180) {

          puntosGanados += 100;
          xpGanado += 100;

        }


        policia.puntos += puntosGanados;
        policia.xp += xpGanado;


        policia.nivelesCompletados.push(2);

      }

    }


    await policia.save();


    res.json({

      nivel: 2,

      nivelCompletado,

      puntosGanados,

      xpGanado,

      tiempoSegundos,

      puntosTotales: policia.puntos,

      xpTotales: policia.xp

    });


  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      error: "Error completar nivel 2"

    });

  }

};
// ----------------------------
// COMPLETAR NIVEL 3
// ----------------------------

export const completarNivel3 = async (req, res) => {

  try {

    const userId = req.user.id;

    const {
      nivel,
      pistasEncontradas,
      culpableCorrecto
    } = req.body;

    const policia = await Policia.findById(userId);

    if (!policia)
      return res.status(404).json({ error: "Policia no encontrado" });

    const nivelCompletado = culpableCorrecto === true;

    let puntosGanados = 0;
    let xpGanado = 0;

    if (nivelCompletado) {

      if (!policia.nivelesCompletados)
        policia.nivelesCompletados = [];

      if (!policia.nivelesCompletados.includes(3)) {

        puntosGanados = 300;
        xpGanado = 400;

        if (pistasEncontradas >= 5) {
          puntosGanados += 200;
          xpGanado += 200;
        }

        policia.puntos += puntosGanados;
        policia.xp += xpGanado;

        policia.nivelesCompletados.push(3);

      }

    }

    await policia.save();

    res.json({
      nivel: 3,
      nivelCompletado,
      puntosGanados,
      xpGanado,
      puntosTotales: policia.puntos,
      xpTotales: policia.xp
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Error completar nivel 3"
    });

  }

};

export const completarNivel4 = async (req, res) => {

  try {

    const userId = req.user.id;

    const {
      nivel,
      pistasEncontradas,
      culpableCorrecto
    } = req.body;

    const policia = await Policia.findById(userId);

    if (!policia)
      return res.status(404).json({
        error: "Policia no encontrado"
      });

    const nivelCompletado = culpableCorrecto === true;

    let puntosGanados = 0;
    let xpGanado = 0;
    let tituloObtenido = null;

    if (nivelCompletado) {

      if (!policia.nivelesCompletados)
        policia.nivelesCompletados = [];

      if (!policia.titulos)
        policia.titulos = [];

      if (!policia.nivelesCompletados.includes(4)) {

        // 💥 RECOMPENSA BASE (más alta que todos)
        puntosGanados = 500;
        xpGanado = 700;

        // 🔍 BONUS POR INVESTIGACIÓN
        if (pistasEncontradas >= 6) {
          puntosGanados += 300;
          xpGanado += 300;
        }

        // 🧠 BONUS PERFECTO (todas pistas)
        if (pistasEncontradas >= 7) {
          puntosGanados += 200;
          xpGanado += 200;
        }

        policia.puntos += puntosGanados;
        policia.xp += xpGanado;

        policia.nivelesCompletados.push(4);

        // 🏆 TÍTULO POR COMPLETAR NIVEL 4
        tituloObtenido = "🕵️ Maestro de la Investigación";

        if (!policia.titulos.includes(tituloObtenido)) {
          policia.titulos.push(tituloObtenido);
        }

        // 👑 BONUS: COMPLETAR TODOS LOS NIVELES
        const nivelesNecesarios = [1, 2, 3, 4];

        const tieneTodos = nivelesNecesarios.every(n =>
          policia.nivelesCompletados.includes(n)
        );

        if (tieneTodos) {

          const tituloFinal = "👑 Detective Supremo";

          if (!policia.titulos.includes(tituloFinal)) {
            policia.titulos.push(tituloFinal);
            tituloObtenido = tituloFinal;
          }

        }

      }

    }

    await policia.save();

    res.json({
      nivel: 4,
      nivelCompletado,
      puntosGanados,
      xpGanado,
      tituloObtenido,
      puntosTotales: policia.puntos,
      xpTotales: policia.xp
    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Error completar nivel 4"
    });

  }

};

export const actualizarRacha = async (req, res) => {
  try {
    const policia = await Policia.findById(req.user.id);
    if (!policia) return res.status(404).json({ msg: "No encontrado" });
    policia.racha = (policia.racha || 0) + 1;
    await policia.save();
    res.json({ racha: policia.racha });
  } catch (error) {
    res.status(500).json({ error: "Error actualizando racha" });
  }
};