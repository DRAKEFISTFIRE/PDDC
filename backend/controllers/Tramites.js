import { Ciudadano } from "../tabla-models/UsuariCiutada.js";

/**
 * Guarda un trámite dentro del array correspondiente de FormularisTramit
 * @param {string} userId - ID del ciudadano
 * @param {string} tipoTramite - Tipo de trámite ('naixement', 'dni', etc.)
 * @param {Object} datosTramite - Datos del formulario a guardar
 * @returns {Promise<Object>} - Usuario actualizado
 */
export const guardarTramite = async (userId, tipoTramite, datosTramite) => {
  try {
    const ciudadano = await Ciudadano.findById(userId);
    if (!ciudadano) throw new Error("Ciudadano no encontrado");

    if (!ciudadano.FormularisTramit) {
      ciudadano.FormularisTramit = {
        naixement: [],
        dni: [],
        empadronament: [],
        canviDomicili: [],
        certificatPenals: [],
      };
    }

    if (!ciudadano.FormularisTramit[tipoTramite]) {
      ciudadano.FormularisTramit[tipoTramite] = [];
    }

    // Funció per validar enums
    const validarEnum = (valor, valorsVàlids, defecte) => valorsVàlids.includes(valor) ? valor : defecte;

switch (tipoTramite) {
  case "naixement":
    datosTramite.sexe = validarEnum(datosTramite.sexe, ["Home","Dona","Altres"], "Altres");

    if (datosTramite.dataNaixement) {
      const d = new Date(datosTramite.dataNaixement);
      datosTramite.dataNaixement = isNaN(d.getTime()) ? null : d;
    } else {
      datosTramite.dataNaixement = null;
    }
    break;

case "dni":
  datosTramite.tipusTramit = validarEnum(
    datosTramite.tipusTramit,
    ["Nova expedició","Renovació","Pèrdua","Robatori"],
    "Nova expedició"
  );

  // Convertir citaPrevia a boolean
  if (datosTramite.citaPrevia !== undefined) {
    if (typeof datosTramite.citaPrevia === "string") {
      const val = datosTramite.citaPrevia.toLowerCase();
      datosTramite.citaPrevia = val === "true" || val === "1";
    } else {
      datosTramite.citaPrevia = Boolean(datosTramite.citaPrevia);
    }
  } else {
    datosTramite.citaPrevia = false;
  }

  // Convertir dataCita a Date
  if (datosTramite.dataCita) {
    const fecha = new Date(datosTramite.dataCita);
    datosTramite.dataCita = isNaN(fecha.getTime()) ? null : fecha;
  } else {
    datosTramite.dataCita = null;
  }

  break;

case "empadronament":
  datosTramite.tipusHabitatge = validarEnum(
    datosTramite.tipusHabitatge,
    ["Lloguer","Propietat","Cessió"],
    "Lloguer"
  );

  // Convertir dataAlta a Date
  if (datosTramite.dataAlta) {
    const parts = datosTramite.dataAlta.split("/"); // espera formato DD/MM/YYYY
    if (parts.length === 3) {
      const [day, month, year] = parts.map(Number);
      const fecha = new Date(year, month - 1, day); // JS months: 0-11
      datosTramite.dataAlta = isNaN(fecha.getTime()) ? null : fecha;
    } else {
      datosTramite.dataAlta = null;
    }
  } else {
    datosTramite.dataAlta = null;
  }
  break;
case "denunciasEnviadas":
        datosTramite.nombreDenunciante = `${ciudadano.nombre} ${ciudadano.apellido}`;
        datosTramite.dniDenunciante = ciudadano.dni;

        datosTramite.nombreDenunciado = datosTramite.nombreDenunciado || "";
        datosTramite.dniDenunciado = datosTramite.dniDenunciado || "";

        datosTramite.tipo = datosTramite.tipo || "General";
        datosTramite.descripcion = datosTramite.descripcion || "";

        datosTramite.fecha = datosTramite.fecha
          ? new Date(datosTramite.fecha)
          : new Date();

        datosTramite.estado = validarEnum(
          datosTramite.estado,
          ["Pendiente", "Investigando", "Cerrada"],
          "Pendiente"
        );

        datosTramite.destinatario = datosTramite.destinatario || "Policía";
        datosTramite.casoRelacionado = null;
        datosTramite.creatEl = new Date();
        break;
}

    // Comprovar que tots els camps existeixen
    for (const key in datosTramite) {
      if (datosTramite[key] === undefined) datosTramite[key] = "";
    }

    // Afegir al array
    ciudadano.FormularisTramit[tipoTramite].push(datosTramite);

    // 🔹 OTORGAR PUNTOS Y XP
    ciudadano.puntos = (ciudadano.puntos || 0) + 20;
    ciudadano.xp = (ciudadano.xp || 0) + 40;

    // 🔹 CALCULAR NIVEL (opcional: 1 nivel cada 100 XP)
    ciudadano.nivel = Math.floor(ciudadano.xp / 100) + 1;

    // Guardar documento
    await ciudadano.save();

    return { success: true, ciudadano };

  } catch (err) {
    console.error("Error guardando trámite:", err);
    return { success: false, error: err.message, detalles: err.errors };
  }
};
