import React, { use, useEffect, useState } from "react";
import NavbarPolicia from "../../../../menu-componentePolicia/NavbarPolicia.jsx";
import {
  escenasNivel1,
  crearEstadoInicial,
  elegirOpcion,
  siguienteEscena,
  completarNivel1,
  completarNivel2,
  completarNivel3,
  completarNivel4,
  crearEstadoNivel2,
  preguntasNivel2,
  responderNivel2,
  crearEstadoNivel3,
  personasNivel3,
  seleccionarPersona,
  hacerPregunta,   // ← Aquí está la función correcta
  elegirCulpable,
  crearEstadoNivel4,
  personasNivel4,
  seleccionarPersona2,
  hacerPregunta2,
  elegirCulpable2,
  posicionesPersonajesNivel4
} from "./nivellLogic";
import "./nivell1.css";
import "./pasaPalabra.css";
import "./nivel3.css";
import "./nivell4.css"
import { set } from "mongoose";


const pistasNivel3 = [
  {
    id: 1,
    top: "39%",     // posición vertical
    left: "62%",    // posición horizontal
    imagen: "/images/nivell2/prueba1.png",
    text: "Se puede ver el Dni de la esposa de la víctima encima de la mesa, no esta manchado con sangre."
  },
  {
    id: 2,
    top: "58%",
    left: "60%",
    imagen: "/images/nivell2/prueba2.png",
    text: "En el cuadro roto, se puede ver la imagen del difunto con su mejor amigo, se puede observar que esta rota por la mitad."
  },
  {
    id: 3,
    top: "52%",
    left: "25%",
    imagen: "/images/nivell2/prueba3.png",
    text: "Se pueden ver unas llaves en el suelo. Son las llaves del piso y contienen el ADN de Maria, la esposa del difunto."
  },
  {
    id: 4,
    top: "25%",
    left: "36%",
    imagen: "/images/nivell2/prueba4.png",
    text: "Se puede ver el diario del difunto. En el que se puede leer que mantenia una relación secreta con su mejor amigo."
  },
  {
    id: 5,
    top: "25%",
    left: "20%",
    imagen: "/images/nivell2/prueba5.png",
    text: "Se puede ver la pared manchada de sangre brutalmente."
  },
  {
    id: 6,
    top: "55%",
    left: "82%",
    imagen: "/images/nivell2/prueba6.png",
    text: "Se puede ver una de las armas del asesinato, se utilizo la lampara para derribar al difunto y luego uso el cuchillo para rematarlo violentamente."
  }
];


const pistasNivel4 = [
  {
    id: 1,
    top: "43%",
    left: "25%",
    imagen: "/images/nivel4/prueba1.png",
    text: "Se puede ver un documento quemado de la ultima voluntad de la víctima."
  },
  {
    id: 2,
    top: "58%",
    left: "38%",
    imagen: "/images/nivel4/prueba2.png",
    text: "Se puede ver el cadaver de la víctima, se puede ver que ha sido herido en la espalda, pero la causa del veneno puedo haber sido otra. El veneno, o la herida....... "
  },
  {
    id: 3,
    top: "77%",
    left: "95%",
    imagen: "/images/nivel4/prueba3.png",
    text: "Se puede ver una documentación del testamento de la víctima. Pero al haber otro documento de última voluntad significa que los 2 són falsos. O que uno de los dos lo es."
  },
  {
    id: 4,
    top: "73%",
    left: "76%",
    imagen: "/images/nivel4/prueba4_1.png",
    imagenInvestigada: "/images/nivel4/prueba4_2.png", // nueva imagen
    investigable: true, // bandera
    text: "Se puede ver un pote misterioso, que la victima tenia cerca del cuerpo. Que sera?"
  },
  {
    id: 5,
    top: "51%",
    left: "6%",
    imagen: "/images/nivel4/prueba5.png",
    text: "Se puede ver un libro de cuentas y de gastos, si te fijas hay gastos no correspondidos y dudables."
  },
  {
    id: 6,
    top: "22%",
    left: "25%",
    imagen: "/images/nivel4/prueba6.png",
    text: "Se puede ver una serie de numeros concadenados: 111. Podran ser importantes en un futuro."
  },
  {
    "id": 7,
    "top": "22%",
    "left": "56%",
    "imagen": "/images/nivel4/pruebaCat.png",
    "text": "Se puede ver una figura del reloj, abierto, debajo dispone de un cajón, el qual también esta abierto.",
    "subpistas": [
      {
        "imagen": "/images/nivel4/pruebaReloj.png",
        "text": "Se utilizó la lámpara para derribar al difunto."
      },
      {
        "imagen": "/images/nivel4/pruebaCajon.png",
        "text": "Luego se usó el cuchillo para rematarlo violentamente.",
        "subpistas": [
          {
            "imagen": "/images/nivel4/prueba8.png",
            "text": "Fíjate en las manchas de sangre cerca del cuchillo; muestran el último acto del agresor."
          }
        ]
      }
    ]
  },
];


function Nivell1() {
  const [nivelesDesbloqueados, setNivelesDesbloqueados] = useState([]);
  const [nivelActivo, setNivelActivo] = useState(false); // controla si el nivel se abre
  const [estado, setEstado] = useState(crearEstadoInicial());
  const [pasapalabraActivo, setPasapalabraActivo] = useState(false);
  const [respuestaUsuario, setRespuestaUsuario] = useState("");
  // Al inicio del componente Nivell1
  const [estadoPasapalabra, setEstadoPasapalabra] = useState(crearEstadoNivel2());
  //nivel 2
  const [tiempoRestante, setTiempoRestante] = useState(300); // 300 = 5 minutos  
  const [tiempoInicioNivel2, setTiempoInicioNivel2] = useState(null);
  //nivel 3
  const [nivel3Activo, setNivel3Activo] = useState(false);
  const [estadoNivel3, setEstadoNivel3] = useState(crearEstadoNivel3());
  const [respuestaActual, setRespuestaActual] = useState("");
  const [pistaActiva, setPistaActiva] = useState(null);
  const [pistasDescubiertas, setPistasDescubiertas] = useState([]); // array con IDs de pistas descubiertas
  const [culpableSeleccionado, setCulpableSeleccionado] = useState(null); // id del culpable elegido
  const todasPistasDescubiertas = pistasDescubiertas.length === pistasNivel3.length;
  const [resultadoFinal, setResultadoFinal] = useState(null);
  // nivel 4
  const [nivel4Activo, setNivel4Activo] = useState(false);
  const [estadoNivel4, setEstadoNivel4] = useState(crearEstadoNivel4());
  const [respuestaActual4, setRespuestaActual4] = useState("");
  const [pistasDescubiertas4, setPistasDescubiertas4] = useState([]);
  const [pistaActiva4, setPistaActiva4] = useState(null);
  const [culpable4, setCulpable4] = useState(null);
  const [resultadoNivel4, setResultadoNivel4] = useState(null);
  // detectar la pista 4
  const [pistasInvestigadas4, setPistasInvestigadas4] = useState({});
  const [subpistasActuales, setSubpistasActuales] = useState([]);
  const [subpistaIndex, setSubpistaIndex] = useState(0);
  const [historialSubpistas, setHistorialSubpistas] = useState([]);
  const [libroAbierto, setLibroAbierto] = useState(false);
  const [paginaActualLibro, setPaginaActualLibro] = useState(0);
  const [indicePalabra, setIndicePalabra] = useState(0);
  const [nivel1Completado, setNivel1Completado] = useState(false);
  const [nivel2Completado, setNivel2Completado] = useState(false);
  const [nivel3Completado, setNivel3Completado] = useState(false);
  const [nivel4Completado, setNivel4Completado] = useState(false);
  const [racha, setRacha] = useState(0);
  let completado = false
  const libro = {
    111: "El inspector Poirot examinó la sala con atención, buscando cualquier pista que pudiera indicar quién había cometido el crimen.",
    112: "Asesino parecía ser una palabra que nadie quería pronunciar en voz alta aquella noche.",
    113: "Es evidente que alguien en la casa ocultaba más de lo que decía.",
    114: "El silencio del mayordomo levantaba sospechas entre los presentes.",
    115: "Alfred Geaves estaba nervioso, sus manos temblaban mientras relataba los hechos.",
    116: "Que nadie notara su coartada imperfecta resultaba cada vez más extraño.",
    117: "No había duda de que las piezas empezaban a encajar lentamente.",
    118: "Os aseguro que la verdad estaba frente a todos, aunque nadie la veía.",
    119: "Engañe a todos con su actitud servicial y discreta durante años.",
    120: "Finalmente, Poirot reunió a todos y reveló la identidad del culpable."
  };

  // rachas

  const sumarRacha = () => {
  console.log("Sumando Racha")
  setRacha(prev => prev + 1);
};






  useEffect(() => {
const actualizarRachaBackend = async (nivel) => {
  const token = localStorage.getItem("token");
  if (!token) return;
  try {
    const response = await fetch(
      "http://localhost:5000/api/policia/actualizar-racha",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ nivelCompletado: nivel, fecha: new Date() }),
      }
    );
    const data = await response.json();
    console.log("RACHA ACTUALIZADA:", data);
  } catch (error) {
    console.error("Error actualizando racha:", error);
  }
};

  // 👇 DETECTAR QUÉ NIVEL SE COMPLETA

  if (nivel1Completado) {
    actualizarRachaBackend(1);
    setNivel1Completado(false); // reset
  }

  if (nivel2Completado) {
    actualizarRachaBackend(2);
    setNivel2Completado(false);
  }

  if (nivel3Completado) {
    actualizarRachaBackend(3);
    setNivel3Completado(false);
  }

  if (nivel4Completado) {
    actualizarRachaBackend(4);
    setNivel4Completado(false);
  }

}, [nivel1Completado, nivel2Completado, nivel3Completado, nivel4Completado]);


  // Cargar niveles desbloqueados al iniciar
  useEffect(() => {

    const guardados =
      JSON.parse(localStorage.getItem("nivelesDesbloqueados")) || [];

    // Asegurar que el nivel 1 siempre esté desbloqueado
    if (!guardados.includes(1)) {

      guardados.push(1);

      localStorage.setItem(
        "nivelesDesbloqueados",
        JSON.stringify(guardados)
      );

    }

    setNivelesDesbloqueados(guardados);

  }, []);

  useEffect(() => {
    // Si estamos en fase de entrevista y todas las personas están completadas
    if (
      estadoNivel3.fase === "entrevista" &&
      personasNivel3.every(p => p.completado)
    ) {
      setEstadoNivel3(prev => ({ ...prev, fase: "escenaCrimen" }));
    }
  }, [estadoNivel3]);

  useEffect(() => {

    if (estadoPasapalabra.terminado) {
      const haGanado = estadoPasapalabra.fallos === 0;
      // parar contador
      setPasapalabraActivo(false);
      setEstadoPasapalabra(crearEstadoNivel2());
      sumarRacha();
      setTiempoRestante(300);
      if (haGanado) sumarRacha(); // racha extra por ganar

    }

  }, [estadoPasapalabra.terminado]);

  const niveles = [
    { id: 1, top: "60%", left: "25%", fn: completarNivel1 },
    { id: 2, top: "20%", left: "45%", fn: completarNivel2 },
    { id: 3, top: "60%", left: "65%", fn: completarNivel3 },
    { id: 4, top: "40%", left: "75%", fn: completarNivel4 }
  ];

  const investigarPista4 = (id) => {
    setPistasInvestigadas4(prev => ({
      ...prev,
      [id]: true
    }));

    if (pistaActiva4 && pistaActiva4.id === id && pistaActiva4.imagenInvestigada) {
      setPistaActiva4({
        ...pistaActiva4,
        imagen: pistaActiva4.imagenInvestigada
      });
    }
  };


  const entrarEnSubpista = () => {
    const actual = subpistasActuales[subpistaIndex];

    if (!actual || !actual.subpistas) return;

    // Guardar estado actual
    setHistorialSubpistas(prev => [
      ...prev,
      {
        lista: subpistasActuales,
        index: subpistaIndex
      }
    ]);

    // Entrar al siguiente nivel
    setSubpistasActuales(actual.subpistas);
    setSubpistaIndex(0);
  };

  const volverSubpista = () => {
    const ultimo = historialSubpistas[historialSubpistas.length - 1];
    if (!ultimo) return;

    setSubpistasActuales(ultimo.lista);
    setSubpistaIndex(ultimo.index);

    setHistorialSubpistas(prev => prev.slice(0, -1));
  };


  const leerLibro = () => {
    setLibroAbierto(true);
    setPaginaActualLibro(111);
    setIndicePalabra(0);
  };



  const descubrirPista4 = (pista) => {
    setPistasDescubiertas4(prev =>
      prev.includes(pista.id) ? prev : [...prev, pista.id]
    );

    if (pista.subpistas && pista.subpistas.length > 0) {
      setSubpistasActuales(pista.subpistas);
      setSubpistaIndex(0);
    } else {
      setSubpistasActuales([]);
      setSubpistaIndex(0);
    }

    setHistorialSubpistas([]); // 🔥 IMPORTANTE

    setPistaActiva4(pista);
  };

  const obtenerSubPistaActual = () => {
    let actual = pistaRaiz;

    for (let index of rutaSubpistas) {
      if (!actual.subpistas) return null;
      actual = actual.subpistas[index];
    }
    return actual;
  };

 const pistasObligatorias = pistasNivel4
  .filter(p => p.id !== 7)
  .map(p => p.id);

const todasPistasClaveDescubiertas = 
  pistasDescubiertas4.filter(id => pistasObligatorias.includes(id)).length >= 6;

  useEffect(() => {
  console.log("=== DEBUG PISTAS ===");
  console.log("pistasDescubiertas4:", pistasDescubiertas4);
  console.log("tipos:", pistasDescubiertas4.map(x => typeof x));
  console.log("pistasObligatorias:", pistasObligatorias);
  console.log("todasClave:", todasPistasClaveDescubiertas);
}, [pistasDescubiertas4]);

  const descubrirPista = (pista) => {
    setPistaActiva(pista); // mostrar modal
    setPistasDescubiertas(prev => {
      if (!prev.includes(pista.id)) {
        return [...prev, pista.id]; // añadir si no estaba
      }
      return prev;
    });
  };
  const manejarSeleccionCulpable = (idPersona) => {

    console.log("CULPABLE SELECCIONADO:", idPersona);

    const { estado, correcto } = elegirCulpable(estadoNivel3, idPersona);

    setEstadoNivel3({
      ...estado,
      fase: "mostrarResultado"
    });

    setResultadoFinal(correcto);

  };


  useEffect(() => {
    const completarNivel3Backend = async () => {
      if (estadoNivel3.fase !== "mostrarResultado" || resultadoFinal === null) return;
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const response = await fetch(
          "http://localhost:5000/api/policia/completar-nivel-3",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              nivel: 3,
              pistasEncontradas: pistasDescubiertas.length,
              culpableCorrecto: resultadoFinal,
            }),
          }
        );

        const data = await response.json();
        console.log("RESULTADO NIVEL 3:", data);

        if (data.nivelCompletado) {
          completarNivel3();
          actualizarNiveles();
          setNivel3Completado(true); 
          // Mostrar resultado de inmediato
          alert(
            `🎉 Felicidades, asesino encontrado!!\nNivel 3 completado\n+${data.puntosGanados} puntos\n+${data.xpGanado} XP`
          );
          // 🔹 Cerrar nivel inmediatamente después de mostrar el alert
          setNivel3Activo(false);
          setEstadoNivel3(crearEstadoNivel3());
          setResultadoFinal(null);
          setPistasDescubiertas([]);
          setPistaActiva(null);
          setRespuestaActual("");
        } else {
          alert('No has completado el nivel correctamente, has seleccionado a la persona equivocada. ( No has obtenido puntos)')
          setNivel3Activo(false);
        }
      } catch (error) {
        console.error("Error enviando nivel 3:", error);
        alert("Error completando Nivel 3");
      }
    };

    completarNivel3Backend();
  }, [estadoNivel3.fase, resultadoFinal, pistasDescubiertas.length]);


  const handlePasapalabraSubmit = (e) => {
    e.preventDefault();
    const nuevoEstado = responderNivel2(estadoPasapalabra, respuestaUsuario);
    setEstadoPasapalabra(nuevoEstado);
    setRespuestaUsuario(""); // limpiar input
  };

  const handleClick = (nivel) => {

    if (!nivelesDesbloqueados.includes(nivel.id))
      return;

    if (nivel.id === 1) {
      setNivelActivo(true);
      setEstado(crearEstadoInicial());
    } else if (nivel.id === 2) {
      setPasapalabraActivo(true);
      setTiempoRestante(300); // reiniciar tiempo
      setTiempoInicioNivel2(Date.now()); // marcar inicio
      setEstadoPasapalabra(crearEstadoNivel2()); // importante: inicializa el estado de Pasapalabra
    } else if (nivel.id === 3) {
      setNivel3Activo(true);
      setEstadoNivel3(crearEstadoNivel3());
    } else if (nivel.id === 4) {
      setNivel4Activo(true);
      setEstadoNivel4(crearEstadoNivel4());
    } else {
      alert("Nivel en construcción. ¡Próximamente!");
    }
  };
  const completarNivel = async (nivel, respuestas) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Debes iniciar sesión primero");
        return;
      }

      if (siguiente.terminado) {

        const response = await fetch(
          "http://localhost:5000/api/policia/completar-nivel",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + localStorage.getItem("token")
            },
            body: JSON.stringify({
              nivel: 1,
              decisionesTotales: total,
              decisionesCorrectas: correctas
            })
          }
        );

        const data = await response.json();


        console.log("RESPUESTA BACKEND:", data);



        if (data.nivelCompletado) {
          setNivel1Completado(true); // activar racha en useEffect

          alert(`+${data.puntosGanados} puntos / +${data.xpGanado} XP`);

        }


        completarNivel1();

        actualizarNiveles();

        setNivelActivo(false);
        setPasapalabraActivo(false);
        sumarRacha();
        setTiempoRestante(300);
        sumarRacha();

      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        alert("Error: " + (errorData.error || response.statusText));
        return;
      }

      const data = await response.json();

      // Actualizamos localStorage
      const usuario = JSON.parse(localStorage.getItem("user")) || {};
      usuario.puntos = data.puntosTotales;
      usuario.nivelesCompletados = usuario.nivelesCompletados || [];
      if (data.nivelCompletado && !usuario.nivelesCompletados.includes(nivel)) {
        usuario.nivelesCompletados.push(nivel);
      }
      localStorage.setItem("user", JSON.stringify(usuario));

      if (data.nivelCompletado) {
        setNivel1Completado(true);
        alert(`¡Nivel completado! Puntos ganados: ${data.puntosGanados}`);
      } else {
        alert(`Has acertado ${data.preguntasCorrectas}/${data.totalPreguntas}. Sigue intentando.`);
      }

    } catch (err) {
      console.error(err);
      alert("No se pudo conectar con el servidor");
    }
  };

  useEffect(() => {

    const completarNivel2Backend = async () => {

      if (!estadoPasapalabra.terminado) return;

      const token = localStorage.getItem("token");

      if (!token) {
        alert("Debes iniciar sesión");
        return;
      }

      try {

        const tiempoFinal = Date.now();

        const tiempoUsado = Math.floor(
          (tiempoFinal - tiempoInicioNivel2) / 1000
        );

        const total = preguntasNivel2.length;
        const correctas = estadoPasapalabra.aciertos;

        const response = await fetch(
          "http://localhost:5000/api/policia/completar-nivel-2",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token
            },
            body: JSON.stringify({

              nivel: 2,

              decisionesTotales: total,

              decisionesCorrectas: correctas,

              tiempoSegundos: tiempoUsado

            })
          }
        );

        const data = await response.json();

        console.log("RESULTADO NIVEL 2:", data);


        if (data.nivelCompletado) {
          setNivel2Completado(true); // activar racha en useEffect

          alert(
            `Nivel 2 completado\n+${data.puntosGanados} puntos\n+${data.xpGanado} XP\nTiempo: ${tiempoUsado}s`
          );

          completarNivel2();

          actualizarNiveles();

        }


      } catch (error) {

        console.error(error);

        alert("Error enviando nivel 2");

      }

    };


    completarNivel2Backend();


  }, [estadoPasapalabra.terminado]);

useEffect(() => {
  const completarNivel4Backend = async () => {
    if (estadoNivel4.fase !== "elegirCulpable2" || resultadoNivel4 === null) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const response = await fetch(
        "http://localhost:5000/api/policia/completar-nivel-4",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            nivel: 4,
            pistasEncontradas: pistasDescubiertas4.length,
            culpableCorrecto: resultadoNivel4,
          }),
        }
      );
      const data = await response.json();
      if (data.nivelCompletado) {
        setNivel4Completado(true); // activar racha en useEffect
        completarNivel4();
        actualizarNiveles();
        alert(`🎉 ¡Caso resuelto, Inspector!\nEl Dr. Graves ha sido detenido.\nNivel 4 completado\n+${data.puntosGanados} puntos\n+${data.xpGanado} XP\n🏅 Título obtenido: "${data.tituloObtenido || "Gran Detective"}"`);
      } else {
        alert("❌ Has acusado al sospechoso equivocado. El asesino sigue libre.\n(No has obtenido puntos)");
      }
      setNivel4Activo(false);
      sumarRacha();
      setEstadoNivel4(crearEstadoNivel4());
      setResultadoNivel4(null);
      setPistasDescubiertas4([]);
      setPistaActiva4(null);
      setRespuestaActual4("");
    } catch (error) {
      console.error("Error enviando nivel 4:", error);
      alert("Error completando Nivel 4");
    }
  };
  completarNivel4Backend();
}, [estadoNivel4.fase, resultadoNivel4]);


  // useEffect para completar Nivel 3 y mostrar resultado-final antes de cerrar
  useEffect(() => {
    const completarNivel3Backend = async () => {
      // Solo ejecutar si ya se eligió culpable
      if (estadoNivel3.fase !== "mostrarResultado" || resultadoFinal === null) return;
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        // Cambiamos fase a "mostrarResultado" para que se renderice el modal de resultado
        setEstadoNivel3(prev => ({ ...prev, fase: "mostrarResultado" }));

        // Llamada al backend
        const response = await fetch(
          "http://localhost:5000/api/policia/completar-nivel-3",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              nivel: 3,
              pistasEncontradas: pistasDescubiertas.length,
              culpableCorrecto: resultadoFinal,
            }),
          }
        );

        const data = await response.json();
        console.log("RESULTADO NIVEL 3:", data);

        if (data.nivelCompletado) {
          setNivel3Completado(true); // activar racha en useEffect
          completarNivel3();
          actualizarNiveles();
        }

        // 🔥 Esperar 5 segundos antes de cerrar nivel 3
        const timer = setTimeout(() => {
          setNivel3Activo(false);
          setEstadoNivel3(crearEstadoNivel3());
          setResultadoFinal(null);
          setPistasDescubiertas([]);
          setPistaActiva(null);
          setRespuestaActual("");
        }, 5000);

        return () => clearTimeout(timer); // cleanup en caso de desmontaje

      } catch (error) {
        console.error("Error enviando nivel 3:", error);
      }
    };

    completarNivel3Backend();
  }, [estadoNivel3.fase, resultadoFinal, pistasDescubiertas.length]);



  useEffect(() => {

    if (!pasapalabraActivo) return;

    if (tiempoRestante <= 0) {
      setPasapalabraActivo(false);
      alert("⏰ Tiempo terminado");
      setPasapalabraActivo(false);
      return;
    }

    const intervalo = setInterval(() => {
      setTiempoRestante(prev => prev - 1);
    }, 1000);

    return () => clearInterval(intervalo);

  }, [pasapalabraActivo, tiempoRestante]);

  const formatearTiempo = (segundos) => {

    const min = Math.floor(segundos / 60);
    const sec = segundos % 60;

    return `${min}:${sec.toString().padStart(2, "0")}`;

  };


  const clickOpcion = (opcion) => {

    const nuevo = elegirOpcion(estado, opcion);

    setEstado(nuevo);

    setTimeout(async () => {

      const siguiente = siguienteEscena(nuevo);

      setEstado(siguiente);

      if (siguiente.terminado) {

        const token = localStorage.getItem("token");

        const total = escenasNivel1.length;
        const correctas = siguiente.aciertos;

        const response = await fetch(
          "http://localhost:5000/api/policia/completar-nivel",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token
            },
            body: JSON.stringify({

              nivel: 1,

              decisionesTotales: total,

              decisionesCorrectas: correctas

            })
          }
        );

        const data = await response.json();

        console.log(data);


        if (data.nivelCompletado) {
          setNivel1Completado(true); // activar racha en useEffect

          alert(`+${data.puntosGanados} puntos / +${data.xpGanado} XP`);

          completarNivel1();

          actualizarNiveles();

        }

        setNivelActivo(false);

      }

    }, 800);

  };
  const actualizarNiveles = () => {

    const niveles =
      JSON.parse(localStorage.getItem("nivelesDesbloqueados")) || [1];

    let unlocked =
      JSON.parse(localStorage.getItem("unlockedLevels")) || [1];


    // ejemplo: desbloquear nivel 2 cuando nivel 1 esté completado
    if (niveles.includes(1) && !unlocked.includes(2)) {
      unlocked.push(2);
    }

    if (niveles.includes(2) && !unlocked.includes(3)) {
      unlocked.push(3);
    }

    if (niveles.includes(3) && !unlocked.includes(4)) {
      unlocked.push(4);
    }


    localStorage.setItem("unlockedLevels", JSON.stringify(unlocked));

    setNivelesDesbloqueados(unlocked);

  };

  return (
    <div className="home-policia">
      <NavbarPolicia />

      <div className="mapa-container">
        <div className="hud-tiempo">
          <a href="http://localhost:3000/policias/MapadeNiveles">
            <img
              src="/images/paAtras.png"
              alt="volver"
              className="hud-icono"
            />
          </a>
        </div>
        <img src="/images/nivell1.png" className="mapa-fondo" />




        {niveles.map((nivel) => {
          const desbloqueado = nivelesDesbloqueados.includes(nivel.id);
          return (
            <div
              key={nivel.id}
              className={`map-circle ${desbloqueado ? "desbloqueado" : "bloqueado"}`}
              style={{ top: nivel.top, left: nivel.left }}
              onClick={() => handleClick(nivel)}
            >
              {nivel.id}
            </div>
          );
        })}

        {/* Nivel jugable */}
        {nivelActivo && escenasNivel1[estado.escenaActual] && (
          <div className="nivel1-container">
            <button
              className="nivel1-cerrar"
              onClick={() => setNivelActivo(false)}
            >
              ×
            </button>

            <h2 className="nivel1-titulo">
              {escenasNivel1[estado.escenaActual].titulo}
            </h2>
            <img
              className="nivel1-imagen"
              src={escenasNivel1[estado.escenaActual].imagen}
              alt="escena nivel"
            />
            <p className="nivel1-descripcion">
              {escenasNivel1[estado.escenaActual].tipo}
            </p>
            <p className="nivel1-descripcion">
              {escenasNivel1[estado.escenaActual].descripcion}
            </p>

            <div>
              {escenasNivel1[estado.escenaActual].opciones.map((op, i) => (
                <button
                  key={i}
                  className="nivel1-boton"
                  onClick={() => clickOpcion(op)}
                >
                  {op.texto}
                </button>
              ))}
            </div>

            {/* Feedback de la opción elegida */}
            {estado.feedback && <p className="nivel1-feedback">{estado.feedback}</p>}

            {/* Barra de progreso */}
            <div className="nivel1-barra">
              <div
                className="nivel1-progreso"
                style={{
                  width: `${((estado.escenaActual + 1) / escenasNivel1.length) * 100}%`
                }}
              ></div>
            </div>
          </div>
        )}
        {pasapalabraActivo && (
          <div className="pasapalabra-container">+

            <div className="pasapalabra-box">
              <div className="timer">
                ⏱ {formatearTiempo(tiempoRestante)}
              </div>
              {/* ROSCO */}
              <div className="rosco">
                {preguntasNivel2.map((pregunta, i) => {
                  let estadoClase = "pendiente";

                  const estadoLetra = estadoPasapalabra.estados[i];

                  if (estadoLetra === "correcta") estadoClase = "correcta";
                  else if (estadoLetra === "incorrecta") estadoClase = "incorrecta";
                  else if (estadoLetra === "pasada") estadoClase = "pasada"; // 🔹 usar PASADA directamente

                  // Letra activa actual
                  if (
                    i === estadoPasapalabra.indiceActual &&
                    estadoLetra === "pendiente"
                  ) {
                    estadoClase = "activa";
                  }
                  const angle = (360 / preguntasNivel2.length) * i;
                  const radius = 210; // ajustat per que encaixi dins de la caixa
                  const x = radius * Math.cos((angle - 90) * Math.PI / 180);
                  const y = radius * Math.sin((angle - 90) * Math.PI / 180);

                  return (
                    <div
                      key={i}
                      className={`rosco-letra ${estadoClase}`}
                      style={{ transform: `translate(${x}px, ${y}px)` }}
                      onClick={() => {

                        const estadoLetra = estadoPasapalabra.estados[i];

                        // SOLO permitir si es pendiente o pasada
                        if (estadoLetra === "pendiente" || estadoLetra === "pasada") {

                          setEstadoPasapalabra({
                            ...estadoPasapalabra,
                            indiceActual: i
                          });

                        }

                      }}
                    >
                      {pregunta.letra}
                    </div>
                  );
                })}
              </div>

              {/* PANEL DERECHO */}
              <div className="panel">
                {/*si el tiempo es igual o menor a 3 aparezca el duopoli dando un aviso*/}



                {!estadoPasapalabra.terminado ? (
                  <>
                    <h1 className="titulo">PASAPALABRA</h1>
                    <h2 className="letra">
                      {preguntasNivel2[estadoPasapalabra.indiceActual].letra}
                    </h2>
                    <p className="pregunta">
                      {preguntasNivel2[estadoPasapalabra.indiceActual].pista}
                    </p>

                    <form onSubmit={handlePasapalabraSubmit}>
                      <input
                        className="input"
                        value={respuestaUsuario}
                        onChange={(e) => setRespuestaUsuario(e.target.value)}
                        autoFocus
                      />
                    </form>

                    <div className="botones">

                      <button
                        onClick={() => {
                          const nuevoEstado = responderNivel2(
                            estadoPasapalabra,
                            respuestaUsuario
                          );

                          setEstadoPasapalabra(nuevoEstado);
                          setRespuestaUsuario("");
                        }}
                      >
                        Enviar
                      </button>


                      <button
                        onClick={() =>
                          setEstadoPasapalabra(
                            responderNivel2(estadoPasapalabra, "")
                          )
                        }
                      >
                        Pasapalabra
                      </button>


                      <button onClick={() => setPasapalabraActivo(false)}>
                        Salir
                      </button>

                    </div>
                  </>
                ) : (
                  <div className="resultado">
                    <h2>RESULTADO</h2>
                    <p>Aciertos: {estadoPasapalabra.aciertos}</p>
                    <p>Fallos: {estadoPasapalabra.fallos}</p>
                    <button onClick={() => setPasapalabraActivo(false)}>Salir</button>
                  </div>
                )}
              </div>
            </div>
          </div>

        )}
        {nivel3Activo && (
          <div className="nivel3-container">

            {/* Cerrar ventana */}
            <button
              className="nivel1-cerrar"
              onClick={() => setNivel3Activo(false)}
            >
              ×
            </button>

            {/* Briefing inicial */}
            {estadoNivel3.fase === "briefing" && (
              <div className="nivel3-briefing">
                <h2>Informe Inicial</h2>
                <p>
                  Buenas tardes Cadete, día 02/03/2026, en el piso de la calle el Velazquez 42 de Barcelona
                  se ha encontrado el cuerpo sin vida de Juan Pérez, hombre casado de 22 años sin hijos muerto aparentemente a las 20:10 por una arma
                  blanca.
                  Debes entrevistar a los 3 principales implicados y encontrar al asesino, eso significa revisar las pistas y resolver el caso con mucha sabiduria.
                </p>
                <button
                  className="nivel3-boton"
                  onClick={() =>
                    setEstadoNivel3({
                      ...estadoNivel3,
                      fase: "seleccion"
                    })
                  }
                >
                  Comenzar Investigación
                </button>
              </div>
            )}

            {/* Selección de persona */}
            {estadoNivel3.fase === "seleccion" && (
              <div className="nivel3-seleccion">
                <h2>Selecciona a la persona a entrevistar</h2>
                <div className="personas-grid">
                  {personasNivel3.map((persona) => (
                    <div
                      key={persona.id}
                      className={`persona-card ${persona.completado ? "completado" : ""}`}
                      onClick={() =>
                        !persona.completado &&
                        setEstadoNivel3(seleccionarPersona(estadoNivel3, persona.id))
                      }
                    >
                      <img src={persona.imagen} />
                      <p>{persona.nombre}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Entrevista */}
            {estadoNivel3.fase === "entrevista" && (
              <div className="nivel3-entrevista-container">
                {(() => {
                  const persona = personasNivel3.find(p => p.id === estadoNivel3.personaActual);
                  if (!persona) return <p>No hay persona seleccionada</p>;

                  const preguntasDisponibles = persona.preguntas.filter(p => !p.hecha);

                  return (
                    <div className="nivel3-entrevista">
                      {/* Panel izquierda: foto */}
                      <div className="entrevista-foto">
                        <img src={persona.imagen} alt={persona.nombre} />
                        <h2>{persona.nombre}</h2>
                      </div>

                      {/* Panel derecha: preguntas y respuestas */}
                      <div className="entrevista-contenido">
                        {preguntasDisponibles.length > 0 ? (
                          <>
                            <h3>Elige la pregunta que hacer:</h3>
                            <div className="preguntas-grid">
                              {preguntasDisponibles.map((pregunta, i) => (
                                <button
                                  key={i}
                                  className="pregunta-boton"
                                  onClick={() => {
                                    const idPregunta = persona.preguntas.indexOf(pregunta);
                                    const { estado, respuesta } = hacerPregunta(
                                      estadoNivel3,
                                      personasNivel3,
                                      idPregunta
                                    );
                                    setEstadoNivel3(estado);
                                    // Guardar respuesta en el estado para mostrarla
                                    setRespuestaActual(respuesta);
                                  }}
                                >
                                  {pregunta.pregunta}
                                </button>
                              ))}
                            </div>
                            {respuestaActual && (
                              <div className="respuesta-ciudadano">
                                <strong>Ciudadano responde:</strong> {respuestaActual}
                              </div>
                            )}
                          </>
                        ) : (
                          <p>Ya completaste todas las preguntas de {persona.nombre}</p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
            {/* Escena del crimen */}
            {estadoNivel3.fase === "escenaCrimen" && (
              <div
                className="nivel3-escena"
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: "900px",
                  margin: "0 auto",
                  borderRadius: "10px",
                  paddingBottom: "100px"

                }}
              >
                <h2>Escena del Crimen</h2>
                <p style={{ marginTop: "15px" }}>
                  Has entrevistado a todos los implicados. Ahora analiza la escena, encontraras las pistas seleccionando las pequeñas luzes que te guiaran,
                  te avisamos de que estan escondidas, junta la historia y encuentra al asesino.
                </p>
                {/* Imagen principal */}
                <img
                  src="/images/nivell2/escenaMuerto1.png"
                  alt="Escena del crimen"
                  style={{
                    width: "100%",
                    borderRadius: "10px"
                  }}
                />

                {/* Pistas pequeñas (lucecitas) */}
                {/* Pistas pequeñas (lucecitas) */}
                {pistasNivel3.map((pista) =>
                  pista.imagen ? (
                    <div
                      key={pista.id}
                      style={{
                        position: "absolute",
                        top: pista.top,
                        left: pista.left,
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        backgroundColor: "#ffea00",
                        cursor: "pointer",
                        boxShadow: "0 0 8px #ffea00, 0 0 12px #ffea00",
                        transition: "transform 0.2s, box-shadow 0.2s, opacity 0.2s",
                        opacity: 0.8
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.5)";
                        e.currentTarget.style.opacity = "1";
                        e.currentTarget.style.boxShadow = "0 0 12px #ffea00, 0 0 18px #ffea00";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.opacity = "0.8";
                        e.currentTarget.style.boxShadow = "0 0 8px #ffea00, 0 0 12px #ffea00";
                      }}
                      onClick={() => descubrirPista(pista)} // guardamos todo el objeto pista
                    />
                  ) : null
                )}

                {/* Modal de pista */}
                {pistaActiva && (
                  <div
                    onClick={() => setPistaActiva(null)}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      backgroundColor: "rgba(0,0,0,0.9)",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      padding: "30px",
                      zIndex: 1000,
                    }}
                  >
                    <div
                      onClick={(e) => e.stopPropagation()} // evita cerrar al click dentro
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        backgroundColor: "#1e1e1e",
                        borderRadius: "15px",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.7)",
                        overflow: "hidden",
                        maxWidth: "90%",
                        maxHeight: "80%",
                        width: "800px",
                      }}
                    >
                      {/* Imagen izquierda */}
                      <div style={{ flex: "1", position: "relative" }}>
                        <img
                          src={pistaActiva.imagen}
                          alt="Pista"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>

                      {/* Contenido derecho */}
                      <div
                        style={{
                          flex: "1",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          padding: "20px",
                          color: "#fff",
                          position: "relative",
                        }}
                      >
                        {/* Botón de cierre */}
                        <button
                          onClick={() => setPistaActiva(null)}
                          style={{
                            position: "absolute",
                            top: "10px",
                            right: "10px",
                            background: "transparent",
                            color: "#fff",
                            border: "none",
                            fontSize: "1.2rem",
                            cursor: "pointer",
                          }}
                        >
                          ×
                        </button>

                        {/* Texto de la pista */}
                        <p
                          style={{
                            backgroundColor: "rgba(50,50,50,0.7)",
                            padding: "15px",
                            borderRadius: "10px",
                            flexGrow: 1,
                            overflowY: "auto",
                            fontSize: "1rem",
                            lineHeight: "1.5",
                          }}
                        >
                          {pistaActiva.text}
                        </p>

                        {/* Indicador de cerrar */}
                        <small style={{ color: "#ccc", marginTop: "10px" }}>
                          Haz clic en cualquier lugar para cerrar
                        </small>
                      </div>
                    </div>
                  </div>
                )}

                {todasPistasDescubiertas && estadoNivel3.fase === "escenaCrimen" && (
                  <div
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      backgroundColor: "rgba(0,0,0,0.95)",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      zIndex: 1000,
                      padding: "30px",
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: "#1e1e1e",
                        borderRadius: "15px",
                        padding: "30px",
                        maxWidth: "900px",
                        width: "100%",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.7)",
                        color: "#fff",
                      }}
                    >
                      <h2 style={{ marginBottom: "20px", textAlign: "center" }}>
                        ¿Quién es el culpable?
                      </h2>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                          gap: "20px",
                        }}
                      >
                        {personasNivel3.map((persona) => (
                          <div
                            key={persona.id}
                            onClick={() => manejarSeleccionCulpable(persona.id)}
                            style={{
                              backgroundColor: "#2a2a2a",
                              borderRadius: "10px",
                              overflow: "hidden",
                              cursor: "pointer",
                              textAlign: "center",
                              padding: "10px",
                              transition: "transform 0.2s, box-shadow 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "scale(1.05)";
                              e.currentTarget.style.boxShadow = "0 5px 15px rgba(0,0,0,0.5)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                              e.currentTarget.style.boxShadow = "none";
                            }}
                          >
                            <img
                              src={persona.imagen}
                              alt={persona.nombre}
                              style={{ width: "100%", borderRadius: "8px" }}
                            />
                            <div style={{ marginTop: "10px", fontWeight: "600" }}>
                              {persona.nombre}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Resultado debajo */}
                      {estadoNivel3.fase === "mostrarResultado" && resultadoFinal !== null && (
                        <div style={{ marginTop: "25px", textAlign: "center" }}>
                          {resultadoFinal ? (
                            <h2 style={{ color: "#4caf50" }}>✔️ ¡Has atrapado al asesino!</h2>
                          ) : (
                            <h2 style={{ color: "#f44336" }}>❌ Has acusado al sospechoso equivocado...</h2>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>
        )}


         {/* Nivel 4 */}

        
        {nivel4Activo && (
          <div className="nivel4-container">
            <button
              className="nivel4-cerrar"
              onClick={() => setNivel4Activo(false)}
            >
              ×
            </button>

            {/* ===================== */}
            {/* BRIEFING */}
            {/* ===================== */}

            {estadoNivel4.fase === "briefing2" && (

              <div className="nivel4-briefing">

                <h2>Mansión Blackwood</h2>

                <p>

                  Año 1894.

                  Hoy dia 11/03/1894 té infiltras en una fiesta secreta dentro de una antigua mansión victoriana
                  para investigar casos de delitos graves y actos extraños de los invitados."Entre ellos asesinatos, sectas
                  y otros casos". Passas perfecto de la presentación y de seguridad, y passadas unas horas,
                  al Edward intentar mostrar una sorpresa de la fiesta,
                  un gran grito rompe el silencio, y todos corren a averiguar la causa............

                </p>

                <button
                  className="nivel3-boton"
                  onClick={() =>
                    setEstadoNivel4({
                      ...estadoNivel4,
                      fase: "descubrirCadaver2"
                    })
                  }
                >

                  Investigar

                </button>

              </div>

            )}

            {/* ===================== */}
            {/* DESCUBRIR CADAVER */}
            {/* ===================== */}

            {estadoNivel4.fase === "descubrirCadaver2" && (

              <div className="nivel4-cadaver">

                <h2>El Hall de la Mansión</h2>

                <img
                  src="/images/nivel4/imagenCrimen1.png"
                  className="nivel4-imagen"
                />

                <p>

                  Encuentras el cuerpo del señor Blackwood en el suelo.

                  No hay sangre.

                  Solo una copa de vino caída.

                  Sacas tu placa.

                </p>

                <h3>

                  "Policía. Que nadie abandone esta mansión, es una orden."

                </h3>

                <button
                  onClick={() =>
                    setEstadoNivel4({
                      ...estadoNivel4,
                      fase: "escenaCrimen2"
                    })
                  }
                >

                  Analizar escena

                </button>

              </div>

            )}

            {/* ===================== */}
            {/* ESCENA DEL CRIMEN */}
            {/* ===================== */}
            {estadoNivel4.fase === "escenaCrimen2" && (
              <div
                className="nivel4-escena"
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: "900px",
                  margin: "0 auto",
                  borderRadius: "10px",
                  paddingBottom: "100px",
                }}
              >
                <h2>Escena del Crimen</h2>

                <p style={{ marginTop: "15px" }}>
                  Analiza la escena y encuentra todas las pistas ocultas...
                </p>

                {/* IMAGEN */}
                <img
                  src="/images/nivel4/imagenCrimen1.png"
                  className="nivel4-escena-img"
                  alt="Escena del crimen"
                  style={{
                    border: "2px solid #888d8f",

                  }}
                />

                {/* PISTAS */}
                {pistasNivel4.map((pista) => {
                  if (!pista.imagen) return null;

                  return (
                    <div
                      key={pista.id}
                      style={{
                        position: "absolute",
                        top: pista.top,
                        left: pista.left,
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        backgroundColor: "#ffea00",
                        cursor: "pointer",
                        boxShadow: "0 0 8px #ffea00, 0 0 12px #ffea00",
                        transition: "all 0.2s ease",
                        opacity: 0.8
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.5)";
                        e.currentTarget.style.opacity = "1";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.opacity = "0.8";
                      }}
                      onClick={() => {
                        const investigada = pistasInvestigadas4[pista.id];

                        setPistaActiva4({
                          ...pista,
                          imagen:
                            investigada && pista.imagenInvestigada
                              ? pista.imagenInvestigada
                              : pista.imagen
                        });
                        setPistasDescubiertas4(prev =>
                          prev.includes(pista.id) ? prev : [...prev, pista.id]
                        );

                        if (pista.subpistas) {
                          setSubpistasActuales(pista.subpistas);
                          setSubpistaIndex(0);
                        } else {
                          setSubpistasActuales([]);
                        }
                      }}
                    />
                  );
                })}

               {todasPistasClaveDescubiertas && (
                <div style={{ 
                  position: "fixed",
                  bottom: "30px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 999,
                }}>
                  <div style={{color: "white", fontSize: "12px", marginBottom: "8px", textAlign: "center", background: "rgba(0,0,0,0.7)", padding: "4px 8px", borderRadius: "6px"}}>
                    ✅ {pistasDescubiertas4.length}/6 pistas encontradas
                  </div>
                  <button
                    onClick={() =>
                      setEstadoNivel4({
                        ...estadoNivel4,
                        fase: "entrevista2"
                      })
                    }
                    style={{
                      padding: "14px 32px",
                      fontSize: "1.1rem",
                      borderRadius: "10px",
                      backgroundColor: "#4caf50",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: "700",
                      boxShadow: "0 4px 20px rgba(76,175,80,0.6)",
                      display: "block",
                    }}
                  >
                    Continuar a entrevistas →
                  </button>
                </div>
              )}

                {pistaActiva4 && (
                  <div
                    onClick={() => {
                      setPistaActiva4(null);
                      setSubpistasActuales([]);
                      setSubpistaIndex(0);
                    }}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      backgroundColor: "rgba(0,0,0,0.9)",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      padding: "30px",
                      zIndex: 1000,
                    }}
                  >
                    <div
                      onClick={(e) => e.stopPropagation()} // Evita que cierre al click dentro
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        backgroundColor: "#1e1e1e",
                        borderRadius: "15px",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.7)",
                        overflow: "hidden",
                        maxWidth: "90%",
                        maxHeight: "80%",
                        width: "900px",
                      }}
                    >
                      {/* Imagen izquierda */}
                      <div style={{ flex: "1", position: "relative" }}>
                        <img
                          src={
                            subpistasActuales.length > 0
                              ? subpistasActuales[subpistaIndex].imagen
                              : pistasInvestigadas4[pistaActiva4.id] &&
                                pistaActiva4.imagenInvestigada
                                ? pistaActiva4.imagenInvestigada
                                : pistaActiva4.imagen
                          }
                          alt="Pista"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>

                      {/* Contenido derecho */}
                      <div
                        style={{
                          flex: "1",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          padding: "20px",
                          color: "#fff",
                          position: "relative",
                        }}
                      >
                        {/* Botón de cierre */}
                        <button
                          onClick={() => {
                            setPistaActiva4(null);
                            setSubpistasActuales([]);
                            setSubpistaIndex(0);
                          }}
                          style={{
                            position: "absolute",
                            top: "10px",
                            right: "10px",
                            background: "transparent",
                            color: "#fff",
                            border: "none",
                            fontSize: "1.2rem",
                            cursor: "pointer",
                          }}
                        >
                          ×
                        </button>

                        {/* Texto */}
                        <p
                          style={{
                            backgroundColor: "rgba(50,50,50,0.7)",
                            padding: "15px",
                            borderRadius: "10px",
                            flexGrow: 1,
                            overflowY: "auto",
                            fontSize: "1rem",
                            lineHeight: "1.5",
                          }}
                        >
                          {subpistasActuales.length > 0
                            ? subpistasActuales[subpistaIndex].text
                            : pistaActiva4.text}
                        </p>

                        {/* Botones de acciones */}
                        <div style={{ marginTop: "15px", display: "flex", flexWrap: "wrap", gap: "10px" }}>
                          {subpistasActuales[subpistaIndex]?.imagen === "/images/nivel4/prueba8.png" && (
                            <button
                              onClick={leerLibro}
                              style={{
                                padding: "10px 18px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                backgroundColor: "#ffd700",
                                color: "#000",
                                fontWeight: "600",
                                border: "none",
                                boxShadow: "0 3px 8px rgba(0,0,0,0.3)",
                              }}
                            >
                              📖 Leer libro
                            </button>
                          )}

                          {subpistasActuales.length > 0 &&
                            subpistasActuales[subpistaIndex].subpistas && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const subActual = subpistasActuales[subpistaIndex];
                                  setHistorialSubpistas(prev => [
                                    ...prev,
                                    { lista: subpistasActuales, index: subpistaIndex },
                                  ]);
                                  setSubpistasActuales(subActual.subpistas);
                                  setSubpistaIndex(0);
                                }}
                                style={{
                                  padding: "10px 18px",
                                  borderRadius: "8px",
                                  cursor: "pointer",
                                  backgroundColor: "#4caf50",
                                  color: "#fff",
                                  border: "none",
                                  fontWeight: "500",
                                }}
                              >
                                Ver más 🔍
                              </button>
                            )}

                          {libroAbierto && (
                            <div
                              style={{
                                position: "fixed",
                                top: 0,
                                left: 0,
                                width: "100vw",
                                height: "100vh",
                                backgroundColor: "rgba(0,0,0,0.9)",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                padding: "30px",
                                zIndex: 1000,
                                color: "#fff",
                                fontFamily: "serif",
                              }}
                              onClick={() => setLibroAbierto(false)}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  backgroundColor: "#1e1e1e",
                                  borderRadius: "15px",
                                  padding: "20px",
                                  maxWidth: "700px",
                                  width: "100%",
                                  boxShadow: "0 10px 30px rgba(0,0,0,0.7)"
                                }}
                                onClick={(e) => e.stopPropagation()} // evita cerrar al hacer click dentro
                              >
                                <h3>Página {paginaActualLibro}</h3>
                                <p style={{ lineHeight: "1.6", minHeight: "100px" }}>
                                  {libro[paginaActualLibro]}
                                </p>

                                <div style={{ marginTop: "10px" }}>
                                  <strong>Palabra actual: </strong>
                                  <span style={{ backgroundColor: "#333", padding: "2px 5px", borderRadius: "5px" }}>
                                    {libro[paginaActualLibro].split(" ")[indicePalabra]}
                                  </span>
                                  <div style={{ marginTop: "10px" }}>
                                    <button
                                      disabled={indicePalabra === 0}
                                      onClick={() => setIndicePalabra(indicePalabra - 1)}
                                      style={{ marginRight: "10px" }}
                                    >
                                      ← Palabra anterior
                                    </button>
                                    <button
                                      disabled={indicePalabra === libro[paginaActualLibro].split(" ").length - 1}
                                      onClick={() => setIndicePalabra(indicePalabra + 1)}
                                    >
                                      Siguiente palabra →
                                    </button>
                                  </div>
                                </div>

                                <div style={{ marginTop: "20px" }}>
                                  <button
                                    disabled={paginaActualLibro === 111}
                                    onClick={() => { setPaginaActualLibro(paginaActualLibro - 1); setIndicePalabra(0); }}
                                    style={{ marginRight: "10px" }}
                                  >
                                    ← Página anterior
                                  </button>
                                  <button
                                    disabled={paginaActualLibro === 120}
                                    onClick={() => { setPaginaActualLibro(paginaActualLibro + 1); setIndicePalabra(0); }}
                                  >
                                    Página siguiente →
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}


                          {historialSubpistas.length > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const ultimo = historialSubpistas[historialSubpistas.length - 1];
                                if (!ultimo) return;
                                setSubpistasActuales(ultimo.lista);
                                setSubpistaIndex(ultimo.index);
                                setHistorialSubpistas(prev => prev.slice(0, -1));
                              }}
                              style={{
                                padding: "10px 18px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                backgroundColor: "#f44336",
                                color: "#fff",
                                border: "none",
                                fontWeight: "500",
                              }}
                            >
                              ⬅ Volver
                            </button>
                          )}

                          {pistaActiva4.investigable && !pistasInvestigadas4[pistaActiva4.id] && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                investigarPista4(pistaActiva4.id);
                              }}
                              style={{
                                padding: "10px 18px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                backgroundColor: "#2196f3",
                                color: "#fff",
                                border: "none",
                                fontWeight: "500",
                              }}
                            >
                              Investigar pista
                            </button>
                          )}
                        </div>

                        {/* Navegación subpistas */}
                        {subpistasActuales.length > 1 && (
                          <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                            <button
                              disabled={subpistaIndex === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSubpistaIndex(prev => prev - 1);
                              }}
                              style={{
                                padding: "8px 16px",
                                borderRadius: "6px",
                                cursor: subpistaIndex === 0 ? "not-allowed" : "pointer",
                                backgroundColor: "#757575",
                                color: "#fff",
                                border: "none",
                                opacity: subpistaIndex === 0 ? 0.5 : 1,
                              }}
                            >
                              ← Anterior
                            </button>
                            <button
                              disabled={subpistaIndex === subpistasActuales.length - 1}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSubpistaIndex(prev => prev + 1);
                              }}
                              style={{
                                padding: "8px 16px",
                                borderRadius: "6px",
                                cursor: subpistaIndex === subpistasActuales.length - 1 ? "not-allowed" : "pointer",
                                backgroundColor: "#757575",
                                color: "#fff",
                                border: "none",
                                opacity: subpistaIndex === subpistasActuales.length - 1 ? 0.5 : 1,
                              }}
                            >
                              Siguiente →
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                

              </div>
            )}

            

            {/* ===================== */}
            {/* ENTREVISTA */}
            {/* ===================== */}

       {estadoNivel4.fase === "entrevista2" && (
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "900px",
              margin: "0 auto",
              borderRadius: "10px",
              paddingBottom: "100px",
            }}
          >
            <h2 style={{ color: "#fff", marginBottom: "10px" }}>
              Interroga a los sospechosos
            </h2>
            <p style={{ color: "#ccc", marginBottom: "15px" }}>
              Haz clic sobre cada persona para interrogarla
            </p>

            {/* IMAGEN GRANDE CON PUNTOS */}
            <div style={{ position: "relative", display: "inline-block", top: "5px", width: "100%" }}>
              <img
                src="/images/nivel4/salaEntrevistas.png"
                alt="Sospechosos"
                style={{ width: "100%", borderRadius: "10px", border: "2px solid #888d8f" }}
              />
              {personasNivel4.every(p => p.preguntas.every(q => q.hecha)) && (
                <div style={{
                  position: "fixed",
                  bottom: "30px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 999,
                  textAlign: "center",
                }}>
                  <div style={{
                    color: "#fff", fontSize: "12px", marginBottom: "8px",
                    background: "rgba(0,0,0,0.7)", padding: "4px 10px", borderRadius: "6px",
                  }}>
                    ✅ Has interrogado a todos los sospechosos
                  </div>
                  <button
                    onClick={() => setEstadoNivel4({ ...estadoNivel4, fase: "elegirCulpable2" })}
                    style={{
                      padding: "14px 32px", fontSize: "1.1rem", borderRadius: "10px",
                      backgroundColor: "#e53935", color: "#fff", border: "none",
                      cursor: "pointer", fontWeight: "700",
                      boxShadow: "0 4px 20px rgba(229,57,53,0.6)",
                    }}
                  >
                    Acusar al culpable →
                  </button>
                </div>
              )}

              {/* PUNTOS SOBRE CADA PERSONA */}
              {personasNivel4.map((persona) => {
                // 🔹 Ajusta estos top/left para cada persona según donde estén en tu imagen
                const pos = posicionesPersonajesNivel4[persona.id] ?? { top: "50%", left: "50%" };
                const estaActiva = estadoNivel4.personaActual === persona.id;
                const todasHechas = persona.preguntas.every(p => p.hecha);

                return (
                  <div
                    key={persona.id}
                    onClick={() => setEstadoNivel4({ ...estadoNivel4, personaActual: persona.id })}
                    style={{
                      position: "absolute",
                      top: pos.top,
                      left: pos.left,
                      transform: "translate(-50%, -50%)",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    {/* Anillo pulsante */}
                    <div style={{
                      width: "18px",
                      height: "18px",
                      borderRadius: "50%",
                      backgroundColor: todasHechas ? "#4caf50" : estaActiva ? "#ff9800" : "#e53935",
                      boxShadow: estaActiva
                        ? "0 0 0 4px rgba(255,152,0,0.4), 0 0 12px #ff9800"
                        : todasHechas
                          ? "0 0 8px #4caf50"
                          : "0 0 8px #e53935, 0 0 16px #e53935",
                      animation: !todasHechas ? "pulsar 1.5s infinite" : "none",
                    }} />
                    {/* Nombre */}
                    <span style={{
                      color: "#fff",
                      fontSize: "0.7rem",
                      fontWeight: "700",
                      backgroundColor: "rgba(0,0,0,0.7)",
                      padding: "2px 6px",
                      borderRadius: "4px",
                      whiteSpace: "nowrap",
                    }}>
                      {todasHechas ? "✔ " : ""}{persona.nombre}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* PANEL DE ENTREVISTA — aparece encima de la imagen */}
          {estadoNivel4.personaActual && (() => {
            const persona = personasNivel4.find(p => p.id === estadoNivel4.personaActual);
            if (!persona) return null;
            const preguntas = persona.preguntas.filter(p => !p.hecha);

            return (
              <div
                onClick={() => setEstadoNivel4({ ...estadoNivel4, personaActual: null })}
                style={{
                  position: "fixed",
                  top: 0, left: 0,
                  width: "100vw", height: "100vh",
                  backgroundColor: "rgba(0,0,0,0.6)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  zIndex: 1100,
                }}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    backgroundColor: "#1e1e1e",
                    borderRadius: "12px",
                    padding: "25px",
                    display: "flex",
                    gap: "20px",
                    color: "#fff",
                    border: "1px solid #333",
                    maxWidth: "600px",
                    width: "90%",
                    position: "relative",
                  }}
                >
                  {/* X azul para cerrar */}
                  <button
                    onClick={() => setEstadoNivel4({ ...estadoNivel4, personaActual: null })}
                    style={{
                      position: "absolute",
                      top: "10px", right: "12px",
                      background: "transparent",
                      border: "none",
                      color: "#2196f3",
                      fontSize: "1.5rem",
                      cursor: "pointer",
                      fontWeight: "700",
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </button>

                  {/* Foto */}
                  <div style={{ textAlign: "center", minWidth: "120px" }}>
                    <img
                      src={persona.imagen}
                      alt={persona.nombre}
                      style={{ width: "100px", borderRadius: "8px", border: "2px solid #555" }}
                    />
                    <p style={{ marginTop: "8px", fontWeight: "700" }}>{persona.nombre}</p>
                  </div>

                  {/* Preguntas */}
                  <div style={{ flex: 1 }}>
                    {preguntas.length > 0 ? (
                      <>
                        <h3 style={{ marginBottom: "12px" }}>¿Qué le preguntas?</h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          {preguntas.map((pregunta, i) => (
                            <button
                              key={i}
                              className="pregunta-boton"
                              onClick={() => {
                                const idPregunta = persona.preguntas.indexOf(pregunta);
                                const { estado, respuesta } = hacerPregunta2(
                                  estadoNivel4, personasNivel4, idPregunta
                                );
                                setEstadoNivel4(estado);
                                setRespuestaActual4(respuesta);
                              }}
                            >
                              {pregunta.pregunta}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p style={{ color: "#4caf50", fontWeight: "600" }}>
                        ✔ Has terminado con {persona.nombre}
                      </p>
                    )}

                    {respuestaActual4 && (
                      <div className="respuesta-ciudadano" style={{ marginTop: "12px" }}>
                        {respuestaActual4}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

    {/* CSS animación pulsar */}
    <style>{`
      @keyframes pulsar {
        0% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.4); opacity: 0.7; }
        100% { transform: scale(1); opacity: 1; }
      }
    `}</style>
  </div>
)}

            {/* RESULTADO */}

           {estadoNivel4.fase === "elegirCulpable2" && (
  <div style={{
    position: "fixed", top: 0, left: 0,
    width: "100vw", height: "100vh",
    backgroundColor: "rgba(0,0,0,0.95)",
    display: "flex", justifyContent: "center", alignItems: "center",
    zIndex: 1200, padding: "30px",
  }}>
    <div style={{
      backgroundColor: "#1e1e1e", borderRadius: "15px", padding: "30px",
      maxWidth: "900px", width: "100%",
      boxShadow: "0 10px 30px rgba(0,0,0,0.7)", color: "#fff",
    }}>
      <h2 style={{ marginBottom: "8px", textAlign: "center" }}>¿Quién es el asesino?</h2>
      <p style={{ textAlign: "center", color: "#aaa", marginBottom: "24px", fontSize: "0.9rem" }}>
        Solo tienes una oportunidad. Elige con cuidado.
      </p>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
        gap: "16px",
      }}>
        {personasNivel4.map((persona) => (
          <div
            key={persona.id}
            onClick={() => {
              const { correcto } = elegirCulpable2(estadoNivel4, persona.id);
              setResultadoNivel4(correcto);
              setEstadoNivel4(prev => ({ ...prev, fase: "elegirCulpable2" }));
            }}
            style={{
              backgroundColor: "#2a2a2a", borderRadius: "10px",
              overflow: "hidden", cursor: "pointer", textAlign: "center",
              padding: "10px", border: "1px solid #333",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "scale(1.05)";
              e.currentTarget.style.borderColor = "#e53935";
              e.currentTarget.style.boxShadow = "0 5px 20px rgba(229,57,53,0.4)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.borderColor = "#333";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <img src={persona.imagen} alt={persona.nombre}
              style={{ width: "100%", borderRadius: "8px", objectFit: "cover" }}
            />
            <div style={{ marginTop: "8px", fontWeight: "600", fontSize: "0.85rem" }}>
              {persona.nombre}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)}

          </div>
        )}
      </div>
    </div>
  );
}

export default Nivell1;
