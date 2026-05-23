import { Policia } from "../tabla-models/UsuariPolicia.js";


const agregarNotificacion = async (policiaId, notif) => {
  const textoFinal =
    notif.texto?.trim() ||
    (notif.titulo && notif.descripcion
      ? `${notif.titulo} - ${notif.descripcion}`
      : notif.titulo || "Nueva notificación");

  const key =
    notif.key ||
    `${notif.tipo}_${notif.titulo}_${notif.descripcion}`
      .toLowerCase()
      .replace(/\s+/g, "_");

  // 🔍 DEBUG
  console.log("📬 Guardando notificación:", { tipo: notif.tipo, titulo: notif.titulo, textoFinal, key });

  const existe = await Policia.exists({
    _id: policiaId,
    "notificaciones.key": key
  });

  if (existe) {
    console.log("⚠️ Ya existe, se omite:", key);
    return;
  }

  const policia = await Policia.findById(policiaId);
  if (!policia) return;

  policia.notificaciones.push({
    tipo: notif.tipo || "info",
    titulo: notif.titulo || "Notificación",
    descripcion: notif.descripcion || "",
    texto: textoFinal,
    fecha: new Date(),
    leido: false,
    key
  });

  await policia.save({ validateModifiedOnly: true });
  console.log("✅ Notificación guardada correctamente");
};



// ============================
// TÍTULOS POR NIVEL (ENDGAME)
// ============================

const TITULOS_POR_NIVEL = [
  { nivel: 1,    titulo: "🐣 Cadete en Prácticas" },

  { nivel: 25,   titulo: "🔍 Agente de Patrulla" },
  { nivel: 50,   titulo: "📋 Inspector Novato" },
  { nivel: 75,   titulo: "🕵️ Detective Urbano" },
  { nivel: 78,   titulo: "🚓 Oficial de los 70" },
  { nivel: 100,  titulo: "⭐ Agente Destacado" },
  { nivel: 150,  titulo: "🏅 Inspector de Élite" },
  { nivel: 200,  titulo: "🎖️ Comandante de Distrito" },

  { nivel: 300,  titulo: "🦅 Operaciones Especiales" },
  { nivel: 400,  titulo: "🏆 Gran Inspector" },

  { nivel: 600,  titulo: "👑 Comisario Supremo" },
  { nivel: 1000, titulo: "🌟 LEYENDA ABSOLUTA" },
];

// ============================
// TÍTULOS POR XP (DURO)
// ============================

const TITULOS_POR_XP = [
  { xp: 5000,    titulo: "✅ Primeros Méritos" },
  { xp: 25000,   titulo: "💪 Agente Comprometido" },
  { xp: 75000,   titulo: "🔥 Veterano de Campo" },
  { xp: 150000,  titulo: "💎 Experto Policial" },
  { xp: 300000,  titulo: "🚀 Élite Operativa" },
  { xp: 600000,  titulo: "🧠 Estratega Supremo" },
  { xp: 1000000, titulo: "⚡ Mito del Servicio" },
];

// ============================
// TÍTULOS POR CASOS
// ============================

const TITULOS_POR_CASOS = [
  { casos: 1,   titulo: "🗂️ Primer Caso Resuelto" },
  { casos: 10,  titulo: "🔎 Investigador en Activo" },
  { casos: 25,  titulo: "⚖️ Resolutor de Conflictos" },
  { casos: 75,  titulo: "🕵️ Maestro de la Investigación" },
  { casos: 150, titulo: "🏛️ Guardián de la Justicia" },
];

// ============================
// TÍTULOS POR RACHA
// ============================

const TITULOS_POR_RACHA = [
  { racha: 3,  titulo: "📅 Constancia Policial" },
  { racha: 10, titulo: "🔁 Racha Imparable" },
  { racha: 25, titulo: "🌊 Flujo Continuo" },
  { racha: 50, titulo: "⚡ Dedicación Absoluta" },
];

// ============================
// MEDALLAS (VISUALES + RAREZA)
// ============================

const MEDALLAS = [
  // EARLY (para que SIEMPRE se vea algo)
  {
    id: "medalla7.png",
    nivel: 1,
    img: "/images/medallas/medalla7.png",
    descripcion: "Primera conexión",
    rareza: "comun"
  },
  {
    id: "medalla6.png",
    nivel: 10,
    img: "/images/medallas/medalla6.png",
    descripcion: "Nivel 10 — agente activo",
    rareza: "comun"
  },
  {
    id: "medalla5.png",
    nivel: 25,
    img: "/images/medallas/medalla5.png",
    descripcion: "Nivel 25 — progreso sólido",
    rareza: "rara"
  },

  // MID GAME
  {
    id: "medalla4.png",
    nivel: 50,
    img: "/images/medallas/medalla4.png",
    descripcion: "Nivel 50 — veterano",
    rareza: "epica"
  },
  {
    id: "medalla3.png",
    nivel: 100,
    img: "/images/medallas/medalla3.png",
    descripcion: "Nivel 100 — élite",
    rareza: "epica"
  },

  // ENDGAME
  {
    id: "medalla2.png",
    nivel: 300,
    img: "/images/medallas/medalla2.png",
    descripcion: "Nivel 300 — leyenda viva",
    rareza: "legendaria"
  },
  {
    id: "medalla1.png",
    nivel: 1000,
    img: "/images/medallas/medalla1.png",
    descripcion: "🏆 LEYENDA ABSOLUTA",
    rareza: "legendaria"
  }
];
// ============================
// FUNCIÓN PRINCIPAL
// ============================

export const actualizarLogros = async (policiaId) => {
  try {
    const policia = await Policia.findById(policiaId);
    if (!policia) return null;

    const oldTitulos = new Set(policia.titulos || []);
    const oldMedallas = new Set(policia.medallas || []);

    const titulosSet = new Set(policia.titulos || []);
    const medallasSet = new Set(policia.medallas || []);

    const nivel = policia.nivel || 0;
    const xp = policia.xp || 0;
    const racha = policia.racha || 0;
    const casos = policia.casosResueltos || 0;

    // ============================
    // TÍTULOS
    // ============================
    TITULOS_POR_NIVEL.forEach(t => {
      if (nivel >= t.nivel) titulosSet.add(t.titulo);
    });

    TITULOS_POR_XP.forEach(t => {
      if (xp >= t.xp) titulosSet.add(t.titulo);
    });

    TITULOS_POR_CASOS.forEach(t => {
      if (casos >= t.casos) titulosSet.add(t.titulo);
    });

    TITULOS_POR_RACHA.forEach(t => {
      if (racha >= t.racha) titulosSet.add(t.titulo);
    });

    // ============================
    // MEDALLAS
    // ============================
    MEDALLAS.forEach(m => {
      if (m.nivel && nivel >= m.nivel) medallasSet.add(m.id);
      if (m.xp && xp >= m.xp) medallasSet.add(m.id);
      if (m.casos && casos >= m.casos) medallasSet.add(m.id);
    });

    const titulos = [...titulosSet];
    const medallas = [...medallasSet];

    // ============================
    // 🔥 DETECTAR NUEVOS LOGROS
    // ============================
    const nuevosTitulos = titulos.filter(t => !oldTitulos.has(t));
    const nuevasMedallas = medallas.filter(m => !oldMedallas.has(m));

    // ============================
    // 🔔 NOTIFICACIONES
    // ============================

for (const titulo of nuevosTitulos) {
  await agregarNotificacion(policiaId, {
    tipo: "logro",
    titulo: "🏅 Nuevo título desbloqueado",
    descripcion: titulo,
    texto: `🔥 Has desbloqueado el título: "${titulo}". Sigue subiendo de rango en el cuerpo policial.`
  });
}

for (const m of nuevasMedallas) {
  const medalla = MEDALLAS.find(x => x.id === m);

  await agregarNotificacion(policiaId, {
    tipo: "medalla",
    titulo: "🎖️ Nueva medalla obtenida",
    descripcion: medalla?.descripcion || "Medalla desbloqueada",
    texto: `🏆 Has conseguido una nueva medalla: "${medalla?.descripcion || "Desconocida"}". Tu reputación aumenta.`
  });
}

    // ============================
    // GUARDAR SOLO SI CAMBIA
    // ============================
    if (
      titulos.length !== (policia.titulos || []).length ||
      medallas.length !== (policia.medallas || []).length
    ) {
      await Policia.findByIdAndUpdate(policiaId, {
        titulos,
        medallas,
      });
    }

    // ============================
    // FRONTEND DATA
    // ============================
    const medallasFull = MEDALLAS.filter(m =>
      medallas.includes(m.id)
    );

    return {
      titulos,
      medallas,
      medallasFull,
    };

  } catch (err) {
    console.error("Error en actualizarLogros:", err);
    return null;
  }
};


export const actualizarRacha = async (req, res) => {
  try {
    const policia = await Policia.findById(req.user.id);
    if (!policia) return res.status(404).json({ msg: "No encontrado" });
    policia.racha = (policia.racha || 0) + 1;
    await policia.save({ validateModifiedOnly: true });
    res.json({ racha: policia.racha });
  } catch (error) {
    res.status(500).json({ error: "Error actualizando racha" });
  }
};



export async function calcularDias(fechaInicio) {
  const ahora = new Date();
  const inicio = new Date(fechaInicio);
  const diferenciaMs = ahora - inicio; // diferencia en milisegundos
  const dosDiasMs = 2 * 24 * 60 * 60 * 1000;
  return diferenciaMs >= dosDiasMs;
}


export const borrarRacha = async (req, res) => {
  try {
    const policia = await Policia.findById(req.user.id);
    if (!policia) return res.status(404).json({ msg: "No encontrado" });

    const ultimaActualizacion = policia.fechaUltimaRacha || policia.updatedAt; 
    // Si no tienes fechaUltimaRacha, usa updatedAt como referencia

    const hanPasadoDosDias = await calcularDias(ultimaActualizacion);

    if (hanPasadoDosDias) {
      policia.racha = 0;
      await policia.save({ validateModifiedOnly: true });
      return res.json({ msg: "Racha reseteada por inactividad", racha: 0 });
    } else {
      return res.json({ msg: "Racha aún válida", racha: policia.racha });
    }

  } catch (err) {
    console.error("Error en borrarRacha:", err);
    return res.status(500).json({ error: "Error borrando racha" });
  }
};

