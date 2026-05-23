// nivell1.ts


// ============================
// TIPOS
// ============================

export interface Opcion {

  texto: string;
  correcta: boolean;
  feedback: string;

}

export interface Escena {

  id: number;
  imagen: string;
  titulo: string;
  descripcion: string;
  tipo: string;
  opciones: Opcion[];

}

export interface EstadoNivel {

  escenaActual: number;
  terminado: boolean;
  aciertos: number;
  fallo: boolean;
  feedback: string;

}

// exports pasaPalabra

export interface PreguntaPasapalabra {

  letra: string;

  pista: string;

  respuesta: string;

  respuestaUsuario?: string;

  correcta?: boolean;

}

export interface EstadoPasapalabra {

  indiceActual: number;

  terminado: boolean;

  aciertos: number;

  fallos: number;

  estados: string[];   // ⭐ AÑADIR

}


// nivel 3

export interface OpcionEntrevista {
  texto: string;       // Respuesta del ciudadano
  correcta: boolean;   // Si es la respuesta “real” del ciudadano
}

export interface PreguntaEntrevista {
  pregunta: string;         // Pregunta que puede hacer el jugador/policía
  respuesta: OpcionEntrevista;  // Respuesta automática del ciudadano
  hecha?: boolean;          // Si ya se hizo esta pregunta
}

export interface PersonaEntrevista {
  id: number;
  nombre: string;
  imagen: string;
  preguntas: PreguntaEntrevista[];
  completado: boolean;
}

export interface EstadoNivel3 {
  personaActual: number | null;
  entrevistasCompletadas: number;
  fase: "briefing" | "seleccion" | "entrevista" | "escenaCrimen" | "elegirCulpable";
}

export const personasNivel3: PersonaEntrevista[] = [
  {
    id: 1,
    nombre: "María",
    imagen: "/images/nivell2/Maria.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Dónde estaba la noche del incidente?",
        respuesta: { texto: "En el trabajo, cuando ocurrio estaba volviendo para casa", correcta: true },
        hecha: false
      },
      {
        pregunta: "¿Tenía algún problema con el difunto?",
        respuesta: { texto: "Sí, teniamos algun problema des de hace tiempo.", correcta: true },
        hecha: false
      },
      {
        pregunta: "¿Me puedes dejar tu DNI para comprobar tu coartada?",
        respuesta: { texto: "No lo siento, no lo llevo encima, creo que lo he perdido.", correcta: true },
        hecha: false
      }
    ]
  },
  {
    id: 2,
    nombre: "Marc",
    imagen: "/images/nivell2/Marc.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿A qué hora vio al difunto por última vez?",
        respuesta: { texto: "Ayer por la tarde, fuimos a tomar unas cervezas en el bar de la esquina.", correcta: true },
        hecha: false
      },
      {
        pregunta: "¿Cual era la relación entre usted y el difunto?",
        respuesta: { texto: "Muy buena, le queria mucho, era un gran amigo.", correcta: true },
        hecha: false
      },
      {
        pregunta: "¿Donde estaba la noche del incidente?",
        respuesta: { texto: "En casa, viendo la televisión.", correcta: true },
        hecha: false
      }
    ]
  },
  {
    id: 3,
    nombre: "Sergi",
    imagen: "/images/nivell2/Sergi.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Escuchó algún ruido extraño esa noche?",
        respuesta: { texto: "Sí, empeze a oir una pelea y por eso llame a la policia, ya me parecia muy extraño.", correcta: true },
        hecha: false
      },
      {
        pregunta: "¿Vio a alguien sospechoso cerca de la escena del crimen?",
        respuesta: { texto: "Oi a alguien bajar muy rapido, justo unos momentos antes de parar el rudio.", correcta: true },
        hecha: false
      },
      {
        pregunta: "¿Conoce algún conflicto reciente entre vecinos?",
        respuesta: { texto: "Sí, algunas veces se pelean, y Marc lo va a visitar mucho.", correcta: true },
        hecha: false
      }
    ]
  }
];

export function crearEstadoNivel3(): EstadoNivel3 {
  return {
    personaActual: null,
    entrevistasCompletadas: 0,
    fase: "briefing"
  };
}

export function seleccionarPersona(
  estado: EstadoNivel3,
  idPersona: number
): EstadoNivel3 {
  return {
    ...estado,
    personaActual: idPersona,
    fase: "entrevista"
  };
}

export function elegirCulpable(
  estado: EstadoNivel3,
  idPersona: number
): { estado: EstadoNivel3; correcto: boolean } {

  const culpable = 1; // María es la culpable
  const correcto = idPersona === culpable;

  const nuevoEstado: EstadoNivel3 = {
    ...estado,
    fase: "elegirCulpable"
  };

  return {
    estado: nuevoEstado,
    correcto
  };
}


/**
 * El jugador elige qué pregunta hacer al ciudadano.
 * Devuelve el estado actualizado y la respuesta del ciudadano.
 */
export function hacerPregunta(
  estado: EstadoNivel3,
  personas: PersonaEntrevista[],
  idPregunta: number
): { estado: EstadoNivel3; respuesta: string } {
  if (estado.personaActual === null) return { estado, respuesta: "" };

  const persona = personas.find(p => p.id === estado.personaActual);
  if (!persona) return { estado, respuesta: "" };

  const pregunta = persona.preguntas[idPregunta];
  if (!pregunta || pregunta.hecha) return { estado, respuesta: "" };

  // Marcar pregunta como hecha
  pregunta.hecha = true;

  // Comprobar si todas las preguntas de la persona ya fueron hechas
  if (persona.preguntas.every(p => p.hecha)) {
    persona.completado = true;
    const entrevistas = personas.filter(p => p.completado).length;
    estado = {
      ...estado,
      personaActual: null,
      entrevistasCompletadas: entrevistas,
      fase: entrevistas === personas.length ? "escenaCrimen" : "seleccion"
    };
  }

  return { estado, respuesta: pregunta.respuesta.texto };
}








// nivel 4


// ============================
// ENTREVISTAS
// ============================

export interface OpcionEntrevista {
  texto: string;
  correcta: boolean;
}

export interface PreguntaEntrevista {
  pregunta: string;
  respuesta: OpcionEntrevista;
  hecha?: boolean;
}

export interface PersonaEntrevista {
  id: number;
  nombre: string;
  imagen: string;
  preguntas: PreguntaEntrevista[];
  completado: boolean;
}


// ============================
// PISTAS
// ============================

export interface Pista {
  id: number;
  nombre: string;
  descripcion: string;
  encontrada: boolean;
}


// ============================
// REGISTROS
// ============================

export interface RegistroPersona {
  idPersona: number;
  objeto: string;
  descripcion: string;
  encontrado: boolean;
}


// ============================
// ESTADO NIVEL 4
// ============================

export interface EstadoNivel4 {
  personaActual: number | null;

  entrevistasCompletadas: number;
  pistasEncontradas: number;
  registrosRealizados: number;

  fase:
    | "briefing2"
    | "descubrirCadaver2"
    | "escenaCrimen2"
    | "registro2"
    | "seleccion2"
    | "entrevista2"
    | "analizarPistas2"
    | "elegirCulpable2";
}



// ============================
// PERSONAS
// ============================
export const personasNivel4: PersonaEntrevista[] = [

  {
    id: 1,
    nombre: "Lady Eleanor",
    imagen: "/images/nivel4/Eleanor.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Qué relación tenía con el difunto?",
        respuesta: {
          texto: "Era mi primo lejano. Heredamos juntos la mansión familiar, aunque nunca nos llevamos bien.",
          correcta: false
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "En la biblioteca, leyendo. Puedo demostrarlo: dejé mi copa de vino a medias sobre la repisa.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Notó algo extraño esta noche?",
        respuesta: {
          texto: "Vi al doctor entrar al despacho con una pequeña bolsa negra, cosa rara para una cena informal.",
          correcta: true
        },
        hecha: false
      }
    ]
  },

  {
    id: 2,
    nombre: "Sr. Whitmore",
    imagen: "/images/nivel4/Whitemore.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Cuándo vio al difunto por última vez con vida?",
        respuesta: {
          texto: "Hace aproximadamente una hora. Lo vi aceptar una copa de vino de manos del doctor. Estaban en el pasillo.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Tenía enemigos entre los presentes?",
        respuesta: {
          texto: "Era un hombre de negocios despiadado. Varios aquí tenían cuentas pendientes, pero él confiaba ciegamente en su médico.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba usted cuando ocurrió?",
        respuesta: {
          texto: "En el jardín fumando un cigarro. Puedo demostrarlo: la colilla sigue allí.",
          correcta: false
        },
        hecha: false
      }
    ]
  },

  {
    id: 3,
    nombre: "Dr. Graves",
    imagen: "/images/nivel4/doctor.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Qué cree que causó la muerte?",
        respuesta: {
          texto: "A primera vista, un paro cardíaco. Era su padecimiento crónico. No veo indicios de nada más.",
          correcta: false
        },
        hecha: false
      },
      {
        pregunta: "¿Cuándo fue la última vez que le administró medicación?",
        respuesta: {
          texto: "Hace varios días, en mi consulta. Esta noche vine solo como invitado.",
          correcta: false
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba usted cuando ocurrió?",
        respuesta: {
          texto: "En el salón principal, con los demás invitados. Todos pueden confirmarlo.",
          correcta: false
        },
        hecha: false
      }
    ]
  },

  {
    id: 4,
    nombre: "Padre Thomas",
    imagen: "/images/nivel4/padre.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Por qué fue invitado esta noche?",
        respuesta: {
          texto: "El difunto quería hablar en privado. Me mencionó que tenía miedo de alguien cercano, aunque no quiso dar nombres.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "Rezando en el estudio del primer piso. Nadie puede confirmarlo, estaba solo.",
          correcta: false
        },
        hecha: false
      },
      {
        pregunta: "¿Notó algo sospechoso esta noche?",
        respuesta: {
          texto: "El ambiente era tenso. El doctor y el difunto tuvieron una conversación en voz baja cerca del despacho.",
          correcta: true
        },
        hecha: false
      }
    ]
  },

  {
    id: 5,
    nombre: "Clara (la doncella)",
    imagen: "/images/nivel4/doncella.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Vio algo fuera de lo común esta noche?",
        respuesta: {
          texto: "Escuché pasos apresurados en el pasillo superior y vi al doctor bajar las escaleras más rápido de lo normal.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "En la cocina preparando el té. La señora Margaret puede confirmarlo, vino a buscar agua.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Notó algo extraño en la bebida o la comida?",
        respuesta: {
          texto: "El doctor me pidió personalmente que le llevara una copa de agua al señor al despacho. Eso nunca había pasado antes.",
          correcta: true
        },
        hecha: false
      }
    ]
  },

  {
    id: 6,
    nombre: "Señora Margaret",
    imagen: "/images/nivel4/margaret.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Qué relación tenía con el difunto?",
        respuesta: {
          texto: "Era mi hermano menor. Discutíamos mucho últimamente, pero jamás le haría daño.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Discutieron por algún motivo recientemente?",
        respuesta: {
          texto: "Sí, por la herencia y por su insistencia en cambiar el testamento. Pero ese era asunto entre nosotros, nada más.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "En la cocina buscando agua. Clara estaba allí y puede confirmarlo.",
          correcta: false
        },
        hecha: false
      }
    ]
  },

  {
    id: 7,
    nombre: "Edward (el heredero)",
    imagen: "/images/nivel4/edward.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Qué ganaba usted con la muerte del difunto?",
        respuesta: {
          texto: "Según el testamento actual, la mayor parte de la herencia. Pero él llevaba semanas hablando de modificarlo.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "Fui al despacho a hablar con él brevemente. Lo encontré con una copa en la mano y lo dejé vivo. Juro que estaba vivo.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Notó algo extraño?",
        respuesta: {
          texto: "La copa que tenía olía diferente a lo habitual. Pensé que era algún remedio del doctor, ya que él la había preparado.",
          correcta: true
        },
        hecha: false
      }
    ]
  },

  {
    id: 8,
    nombre: "Victoria",
    imagen: "/images/nivel4/victoria.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Qué hacía esta noche?",
        respuesta: {
          texto: "Conversaba con los invitados en el salón. Quería hablar con el difunto, pero el doctor me dijo que estaba descansando.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Tenía relación cercana con el difunto?",
        respuesta: {
          texto: "Éramos muy cercanos. Precisamente por eso noté que el doctor estaba más nervioso de lo habitual esta noche.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Escuchó algo sospechoso?",
        respuesta: {
          texto: "Un grito seguido de un golpe seco. Vinieron del pasillo de arriba, no del salón donde todos decíamos estar.",
          correcta: true
        },
        hecha: false
      }
    ]
  },

  {
    id: 9,
    nombre: "Charles",
    imagen: "/images/nivel4/charles.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "En la terraza tomando aire. Nadie me acompañaba, lo admito.",
          correcta: false
        },
        hecha: false
      },
      {
        pregunta: "¿Qué tipo de relación tenía con el difunto?",
        respuesta: {
          texto: "Éramos socios comerciales. Teníamos diferencias, pero preferíamos resolverlas en el despacho, no así.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Sabe si alguien tenía acceso a medicamentos o venenos?",
        respuesta: {
          texto: "El doctor siempre llevaba su maletín. Una vez lo vi sacar un frasco pequeño y sin etiqueta. No le di importancia entonces.",
          correcta: true
        },
        hecha: false
      }
    ]
  },

  {
    id: 10,
    nombre: "Albert",
    imagen: "/images/nivel4/albert.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "En la terraza con Charles. Podemos confirmarnos mutuamente.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Conocía al difunto desde hace tiempo?",
        respuesta: {
          texto: "Éramos socios desde hace años. Últimamente me preocupaba su estado de salud, aunque el doctor decía que estaba bien.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Notó algo inusual en el comportamiento del doctor esta noche?",
        respuesta: {
          texto: "Sí. Estuvo ausente del salón principal al menos veinte minutos y nadie pareció notarlo.",
          correcta: true
        },
        hecha: false
      }
    ]
  },

  {
    id: 11,
    nombre: "Maria",
    imagen: "/images/nivel4/maria.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "En el salón, sola. Papá me había pedido que esperara allí mientras hablaba con alguien.",
          correcta: false
        },
        hecha: false
      },
      {
        pregunta: "¿Sabía que el difunto tenía un médico de confianza?",
        respuesta: {
          texto: "Sí, el doctor Graves. Papá lo conocía de hace años y confiaba en él completamente, quizás demasiado.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Discutió su padre con alguien recientemente?",
        respuesta: {
          texto: "Con el doctor, sí. Lo escuché decirle que no pensaba seguir pagando sus honorarios especiales. No sé a qué se refería.",
          correcta: true
        },
        hecha: false
      }
    ]
  },
    {
    id: 12,
    nombre: "Lord Henry",
    imagen: "/images/nivel4/henry.png",
    completado: false,
    preguntas: [
      {
        pregunta: "¿Qué parentesco tenía con el difunto?",
        respuesta: {
          texto: "Era su tío por parte paterna. Llevábamos años sin hablarnos por un viejo conflicto familiar.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Dónde estaba cuando ocurrió?",
        respuesta: {
          texto: "En el comedor, terminando mi copa. Al menos dos personas pueden confirmarlo.",
          correcta: true
        },
        hecha: false
      },
      {
        pregunta: "¿Tenía algo que ganar con su muerte?",
        respuesta: {
          texto: "Nada que no pudiera haber conseguido hablando con él. Aunque... el testamento viejo me favorecía bastante.",
          correcta: true
        },
        hecha: false
      }
    ]
  }
 

];

export const posicionesPersonajesNivel4 = {
  1:  { top: "52%", left: "13%" },  // Lady Eleanor      — sofá izq, mujer mayor
  2:  { top: "27%", left: "17%" },  // Sr. Whitmore      — de pie fondo izq
  3:  { top: "45%", left: "38%" },  // Dr. Graves        — centro sentado con copa
  4:  { top: "21%", left: "61%" },  // Padre Thomas      — fondo centro-der, alzacuellos
  5:  { top: "28%", left: "46%" },  // Clara (doncella)  — de pie centro, uniforme
  6:  { top: "51%", left: "82%" },  // Señora Margaret   — sofá der, vestido rojo
  7:  { top: "72%", left: "7%"  },  // Edward (heredero) — primer plano izq
  8:  { top: "28%", left: "94%" },  // Victoria          — de pie fondo der
  9:  { top: "70%", left: "88%" },  // Charles           — primer plano der
  10: { top: "44%", left: "71%" },  // Albert            — sofá der centro
  11: { top: "48%", left: "25%" },  // Maria             — sofá izq, vestido blanco
  12: { top: "45%", left: "59%" },  // Lord Henry        — de pie centro-der, traje oscuro
};

// ============================
// PISTAS ESCENA CRIMEN
// ============================

export const pistasNivel4: Pista[] = [

  {
    id: 1,
    nombre: "Copa de vino",
    descripcion: "Una copa con olor amargo.",
    encontrada: false
  },

  {
    id: 2,
    nombre: "Carta de herencia",
    descripcion: "El difunto iba a cambiar su testamento.",
    encontrada: false
  },

  {
    id: 3,
    nombre: "Polvo blanco",
    descripcion: "Un polvo extraño cerca de la botella.",
    encontrada: false
  }

];



// ============================
// REGISTROS PERSONAS
// ============================

export const registrosNivel4: RegistroPersona[] = [

  {
    idPersona: 1,
    objeto: "Frasco pequeño",
    descripcion: "Un frasco con restos de veneno.",
    encontrado: false
  },

  {
    idPersona: 2,
    objeto: "Llave del despacho",
    descripcion: "Podía entrar al despacho del difunto.",
    encontrado: false
  },

  {
    idPersona: 3,
    objeto: "Guantes médicos",
    descripcion: "Manchados con restos químicos.",
    encontrado: false
  }

];



// ============================
// CREAR ESTADO
// ============================

export function crearEstadoNivel4(): EstadoNivel4 {

  return {

    personaActual: null,
    entrevistasCompletadas: 0,
    pistasEncontradas: 0,
    registrosRealizados: 0,
    fase: "briefing2"

  };

}



// ============================
// DESCUBRIR CADÁVER
// ============================

export function descubrirCadaver2(estado: EstadoNivel4): EstadoNivel4 {

  return {

    ...estado,
    fase: "escenaCrimen2"

  };

}



// ============================
// INVESTIGAR ESCENA
// ============================

export function investigarPista2(
  estado: EstadoNivel4,
  pistas: Pista[],
  idPista: number
): EstadoNivel4 {

  const pista = pistas.find(p => p.id === idPista);

  if (!pista || pista.encontrada) return estado;

  pista.encontrada = true;

  const total = pistas.filter(p => p.encontrada).length;

  return {

    ...estado,
    pistasEncontradas: total,
    fase: total === pistas.length ? "registro2" : "escenaCrimen2"

  };

}



// ============================
// REGISTRAR PERSONAS
// ============================

export function registrarPersona2(
  estado: EstadoNivel4,
  registros: RegistroPersona[],
  idPersona: number
): EstadoNivel4 {

  const registro = registros.find(r => r.idPersona === idPersona);

  if (!registro || registro.encontrado) return estado;

  registro.encontrado = true;

  const total = registros.filter(r => r.encontrado).length;

  return {

    ...estado,
    registrosRealizados: total,
    fase: total === registros.length ? "seleccion2" : "registro2"

  };

}



// ============================
// SELECCIONAR PERSONA
// ============================

export function seleccionarPersona2(
  estado: EstadoNivel4,
  idPersona: number
): EstadoNivel4 {

  return {

    ...estado,
    personaActual: idPersona,
    fase: "entrevista2"

  };

}



// ============================
// HACER PREGUNTA
// ============================

export function hacerPregunta2(
  estado: EstadoNivel4,
  personas: PersonaEntrevista[],
  idPregunta: number
): { estado: EstadoNivel4; respuesta: string } {

  if (estado.personaActual === null)
    return { estado, respuesta: "" };

  const persona = personas.find(p => p.id === estado.personaActual);
  if (!persona) return { estado, respuesta: "" };

  const pregunta = persona.preguntas[idPregunta];
  if (!pregunta || pregunta.hecha)
    return { estado, respuesta: "" };

  pregunta.hecha = true;

  if (persona.preguntas.every(p => p.hecha)) {
    persona.completado = true;
  }

  const entrevistasCompletadas = personas.filter(p => p.completado).length;

  return {
    estado: {
      ...estado,
      entrevistasCompletadas,
    },
    respuesta: pregunta.respuesta.texto
  };
}


// ============================
// ELEGIR CULPABLE
// ============================

export function elegirCulpable2(
  estado: EstadoNivel4,
  idPersona: number
): { estado: EstadoNivel4; correcto: boolean } {

  const culpable = 3; // Dr. Graves

  return {
    correcto: idPersona === culpable,
    estado: { ...estado, fase: "elegirCulpable2" }
  };
}
















export const escenasNivel1: Escena[] = [

  {
    id: 1,
    tipo: "operativa",
    imagen: "/images/nivell1/1.png",
    titulo: "Vehículo en doble fila",
    descripcion:
      "Son las 09:15 de la mañana en una calle con tráfico denso. Un turismo está estacionado en doble fila bloqueando un carril entero.",
    opciones: [
      {
        texto: "Multar el vehículo por estacionamiento indebido",
        correcta: true,
        feedback: "Correcto. Es una infracción sancionable."
      },
      {
        texto: "Ignorar la situación",
        correcta: false,
        feedback: "Incorrecto. Debes intervenir."
      }
    ]
  },

  {
    id: 2,
    tipo: "educativa",
    imagen: "/images/nivell1/2.png",
    titulo: "Peatón cruzando en rojo",
    descripcion:
      "Un peatón cruza con el semáforo en rojo obligando a frenar a varios vehículos.",
    opciones: [
      {
        texto: "Advertir al peatón",
        correcta: true,
        feedback: "Correcto. Intervención educativa adecuada."
      },
      {
        texto: "Ignorar",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 3,
    tipo: "tráfico",
    imagen: "/images/nivell1/3.png",
    titulo: "Conductor sin cinturón",
    descripcion:
      "Detectas a un conductor circulando sin cinturón de seguridad.",
    opciones: [
      {
        texto: "Detener y sancionar",
        correcta: true,
        feedback: "Correcto. Es infracción grave."
      },
      {
        texto: "Solo advertir",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 4,
    tipo: "tráfico",
    imagen: "/images/nivell1/4.png",
    titulo: "Semáforo en rojo",
    descripcion:
      "Un vehículo cruza un semáforo en rojo poniendo en riesgo a peatones.",
    opciones: [
      {
        texto: "Detener y sancionar",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Ignorar",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 5,
    tipo: "seguridad ciudadana",
    imagen: "/images/nivell1/5.png",
    titulo: "Discusión en vía pública",
    descripcion:
      "Dos personas discuten y la situación puede escalar.",
    opciones: [
      {
        texto: "Intervenir para mediar",
        correcta: true,
        feedback: "Correcto. Prevención ante posible agresión."
      },
      {
        texto: "Observar sin intervenir",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 6,
    tipo: "investigación",
    imagen: "/images/nivell1/6.png",
    titulo: "Vehículo sospechoso",
    descripcion:
      "Un coche lleva días estacionado y vecinos alertan comportamiento extraño.",
    opciones: [
      {
        texto: "Consultar matrícula e investigar",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Romper cristal",
        correcta: false,
        feedback: "Incorrecto. No es procedimiento."
      }
    ]
  },

  {
    id: 7,
    tipo: "operativa",
    imagen: "/images/nivell1/7.png",
    titulo: "Accidente leve",
    descripcion:
      "Colisión sin heridos pero con tráfico afectado.",
    opciones: [
      {
        texto: "Asegurar la zona primero",
        correcta: true,
        feedback: "Correcto. Seguridad prioritaria."
      },
      {
        texto: "Multar directamente",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  // ----- NUEVAS ESCENAS -----

  {
    id: 8,
    tipo: "procedimiento",
    imagen: "/images/nivell1/8.png",
    titulo: "Identificación en vía pública",
    descripcion:
      "Un ciudadano se niega inicialmente a identificarse durante una intervención.",
    opciones: [
      {
        texto: "Explicar el motivo legal y requerir identificación",
        correcta: true,
        feedback: "Correcto. Actuación proporcional."
      },
      {
        texto: "Amenazar directamente con detención",
        correcta: false,
        feedback: "Incorrecto. Debe mantenerse proporcionalidad."
      }
    ]
  },

  {
    id: 9,
    tipo: "ética",
    imagen: "/images/nivell1/9.png",
    titulo: "Uso proporcional de la fuerza",
    descripcion:
      "Un individuo muestra resistencia pasiva pero no agresiva.",
    opciones: [
      {
        texto: "Aplicar mínima fuerza necesaria",
        correcta: true,
        feedback: "Correcto. Principio de proporcionalidad."
      },
      {
        texto: "Reducirlo violentamente",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 10,
    tipo: "teórica",
    imagen: "/images/nivell1/10.png",
    titulo: "Principio de legalidad",
    descripcion:
      "Actúas siempre conforme a la ley y normativa vigente.",
    opciones: [
      {
        texto: "Es obligatorio en toda actuación",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Solo en casos graves",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 11,
    tipo: "decisión",
    imagen: "/images/nivell1/11.png",
    titulo: "Persona inconsciente",
    descripcion:
      "Una persona está inconsciente en la calle.",
    opciones: [
      {
        texto: "Avisar servicios médicos y asegurar zona",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Moverla sin valorar riesgos",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 12,
    tipo: "tráfico",
    imagen: "/images/nivell1/12.png",
    titulo: "Conducción temeraria",
    descripcion:
      "Un vehículo zigzaguea peligrosamente.",
    opciones: [
      {
        texto: "Interceptar con seguridad",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Perseguir sin coordinación",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 13,
    tipo: "seguridad ciudadana",
    imagen: "/images/nivell1/13.png",
    titulo: "Posible hurto en comercio",
    descripcion:
      "El vigilante retiene a un sospechoso por hurto.",
    opciones: [
      {
        texto: "Verificar hechos y proceder según ley",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Detener sin comprobar",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 14,
    tipo: "normativa",
    imagen: "/images/nivell1/14.png",
    titulo: "Documentación obligatoria",
    descripcion:
      "Un conductor no porta permiso de conducir.",
    opciones: [
      {
        texto: "Comprobar en base de datos y sancionar si procede",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Ignorar la situación",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 15,
    tipo: "teórica",
    imagen: "/images/nivell1/15.png",
    titulo: "Derechos del detenido",
    descripcion:
      "Una persona va a ser detenida.",
    opciones: [
      {
        texto: "Informar de sus derechos",
        correcta: true,
        feedback: "Correcto. Es obligatorio."
      },
      {
        texto: "Omitir información",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 16,
    tipo: "procedimiento",
    imagen: "/images/nivell1/16.png",
    titulo: "Registro superficial",
    descripcion:
      "Se realiza un cacheo preventivo.",
    opciones: [
      {
        texto: "Respetar dignidad y proporcionalidad",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Realizarlo sin motivo",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 17,
    tipo: "operativa",
    imagen: "/images/nivell1/17.png",
    titulo: "Evento multitudinario",
    descripcion:
      "Gran concentración de personas en plaza pública.",
    opciones: [
      {
        texto: "Establecer dispositivo preventivo",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "No prever riesgos",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 18,
    tipo: "decisión",
    imagen: "/images/nivell1/18.png",
    titulo: "Menor perdido",
    descripcion:
      "Un menor está desorientado y solo.",
    opciones: [
      {
        texto: "Proteger y localizar tutores",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Ignorar",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 19,
    tipo: "ética",
    imagen: "/images/nivell1/19.png",
    titulo: "Trato respetuoso",
    descripcion:
      "Un ciudadano se muestra alterado verbalmente.",
    opciones: [
      {
        texto: "Mantener calma y profesionalidad",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Responder de forma agresiva",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 20,
    tipo: "teórica",
    imagen: "/images/nivell1/20.png",
    titulo: "Cadena de custodia",
    descripcion:
      "Recoges un objeto relacionado con un delito.",
    opciones: [
      {
        texto: "Documentar y preservar correctamente",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Guardarlo sin registro",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 21,
    tipo: "normativa",
    imagen: "/images/nivell1/21.png",
    titulo: "Consumo de alcohol en vía pública",
    descripcion:
      "Grupo consumiendo alcohol donde está prohibido.",
    opciones: [
      {
        texto: "Informar y sancionar si procede",
        correcta: true,
        feedback: "Correcto."
      },
      {
        texto: "Ignorar",
        correcta: false,
        feedback: "Incorrecto."
      }
    ]
  },

  {
    id: 22,
    tipo: "final",
    imagen: "/images/nivell1/22.png",
    titulo: "Fin del turno",
    descripcion:
      "Has completado las intervenciones del nivel.",
    opciones: [
      {
        texto: "Finalizar turno",
        correcta: true,
        feedback: "Nivel completado correctamente."
      }
    ]
  }

];

// array pasa palabra


export const preguntasNivel2: PreguntaPasapalabra[] = [

  {
    letra: "A",
    pista: "Código policial para accidente de tráfico",
    respuesta: "022"
  },

  {
    letra: "B",
    pista: "Código policial para robo",
    respuesta: "010"
  },

  {
    letra: "C",
    pista: "Código policial para disturbios",
    respuesta: "030"
  },

  {
    letra: "D",
    pista: "Código policial para detenido",
    respuesta: "015"
  },

  {
    letra: "E",
    pista: "Código policial para emergencia general",
    respuesta: "091"
  },

  {
    letra: "F",
    pista: "Código policial para falso aviso",
    respuesta: "050"
  },

  {
    letra: "G",
    pista: "Código policial para violencia de género",
    respuesta: "016"
  },

  {
    letra: "H",
    pista: "Código policial para herido",
    respuesta: "061"
  },

  {
    letra: "I",
    pista: "Código policial para identificación",
    respuesta: "017"
  },

  {
    letra: "J",
    pista: "Código policial para jefe requerido",
    respuesta: "025"
  },

  {
    letra: "K",
    pista: "Código policial para solicitar apoyo",
    respuesta: "062"
  },

  {
    letra: "L",
    pista: "Código policial para localización",
    respuesta: "033"
  },

  {
    letra: "M",
    pista: "Código policial para asistencia médica",
    respuesta: "061"
  },

  {
    letra: "N",
    pista: "Código policial para situación negativa",
    respuesta: "000"
  },

  {
    letra: "O",
    pista: "Código policial para operativo en curso",
    respuesta: "040"
  },

  {
    letra: "P",
    pista: "Código policial para prioridad alta",
    respuesta: "999"
  },

  {
    letra: "Q",
    pista: "Código policial para requerimiento de información",
    respuesta: "020"
  },

  {
    letra: "R",
    pista: "Código policial para recibido y comprendido",
    respuesta: "100"
  },

  {
    letra: "S",
    pista: "Código policial para sospechoso armado",
    respuesta: "070"
  },

  {
    letra: "T",
    pista: "Código policial para control de tráfico",
    respuesta: "080"
  },

  {
    letra: "U",
    pista: "Código policial para unidad requerida",
    respuesta: "200"
  },

  {
    letra: "V",
    pista: "Código policial para vehículo sospechoso",
    respuesta: "300"
  },

  {
    letra: "W",
    pista: "Código policial para advertencia",
    respuesta: "400"
  },

  {
    letra: "X",
    pista: "Código policial para situación extrema",
    respuesta: "911"
  },

  {
    letra: "Y",
    pista: "Código policial para confirmación positiva",
    respuesta: "101"
  },

  {
    letra: "Z",
    pista: "Código policial para finalización de servicio",
    respuesta: "999"
  }

];



// ============================
// INICIAR NIVEL
// ============================

export function crearEstadoInicial(): EstadoNivel {

  return {

    escenaActual: 0,
    terminado: false,
    aciertos: 0,
    fallo: false,
    feedback: ""

  };

}



// ============================
// ELEGIR OPCION
// ============================

export function elegirOpcion(
  estado: EstadoNivel,
  opcion: Opcion
): EstadoNivel {

  const nuevoEstado = { ...estado };

  nuevoEstado.feedback = opcion.feedback;

  if (opcion.correcta)
    nuevoEstado.aciertos++;

  else
    nuevoEstado.fallo = true;

  return nuevoEstado;

}



// ============================
// SIGUIENTE ESCENA
// ============================

export function siguienteEscena(
  estado: EstadoNivel
): EstadoNivel {

  const nuevoEstado = { ...estado };

  nuevoEstado.escenaActual++;

  nuevoEstado.feedback = "";

  if (nuevoEstado.escenaActual >= escenasNivel1.length) {

    nuevoEstado.terminado = true;

    completarNivel1();

  }

  return nuevoEstado;

}



// ============================
// COMPLETAR NIVELES
// ============================

function guardarNivel(nivel: number): void {

  const guardados: number[] =
    JSON.parse(localStorage.getItem("nivelesDesbloqueados") || "[]");

  if (!guardados.includes(nivel)) {

    guardados.push(nivel);

    localStorage.setItem(
      "nivelesDesbloqueados",
      JSON.stringify(guardados)
    );

  }

}



export function completarNivel1(): void {

  guardarNivel(1);
  guardarNivel(2);

}



export function completarNivel2(): void {

  guardarNivel(2);

  guardarNivel(3);

}

export function completarNivel3(): void {

  guardarNivel(3);

  guardarNivel(4);

}

export function completarNivel4(): void {

  guardarNivel(4);

}


// ============================
// INICIAR NIVEL 2 PASAPALABRA
// ============================

export function crearEstadoNivel2(): EstadoPasapalabra {

  return {

    indiceActual: 0,

    terminado: false,

    aciertos: 0,

    fallos: 0,

    estados: Array(preguntasNivel2.length).fill("pendiente")

  };

}


// ============================
// RESPONDER PASAPALABRA
// ============================

export function responderNivel2(
  estado: EstadoPasapalabra,
  respuestaUsuario: string
): EstadoPasapalabra {

  const nuevoEstado = { ...estado };

  const index = nuevoEstado.indiceActual;

  const pregunta = preguntasNivel2[index];

  // ⭐ SI ES PASAPALABRA
  if (respuestaUsuario.trim() === "") {

    nuevoEstado.estados[index] = "pasada";

    avanzarIndice(nuevoEstado);

    return nuevoEstado;

  }

  const correcta =
    respuestaUsuario.toUpperCase().trim()
    ===
    pregunta.respuesta;

  if (correcta) {

    nuevoEstado.aciertos++;

    nuevoEstado.estados[index] = "correcta";

  } else {

    nuevoEstado.fallos++;

    nuevoEstado.estados[index] = "incorrecta";

  }

  avanzarIndice(nuevoEstado);

  return nuevoEstado;

}

function avanzarIndice(estado: EstadoPasapalabra) {

  // ✅ Primero comprobar si ya no quedan pendientes
  const quedanPendientes = estado.estados.some(
    e => e === "pendiente"
  );

  if (!quedanPendientes) {

    estado.terminado = true;

    completarNivel2();

    return; // 🔥 IMPORTANTE: salir para evitar bucle infinito

  }

  // ✅ Solo avanzar si quedan pendientes
  let siguiente = estado.indiceActual;

  do {

    siguiente =
      (siguiente + 1)
      %
      estado.estados.length;

  }

  while (
    estado.estados[siguiente]
    !==
    "pendiente"
  );

  estado.indiceActual = siguiente;

}