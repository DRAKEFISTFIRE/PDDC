import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import NavbarCiudadano from "../menu-componenteCiudadano/NavbarCiudadano.jsx";
import "./casos.css";
import { useLanguage } from "../language/language.js";

function EnviarCaso() {
  const navigate = useNavigate();
  const { t } = useLanguage("enviarCaso");

  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    tipo: "Robo",
    prioridad: "Media",
    victimas: [{ nombre: "", dni: "" }],
    ubicacion: "",
    geoData: null, // <-- guardaremos aquí la información de geolocalización
  });

  const [progreso, setProgreso] = useState(0);
  const [mensajeGamificado, setMensajeGamificado] = useState("");
  const [coords, setCoords] = useState({ lat: 0, lng: 0 });

  const [modoMensaje, setModoMensaje] = useState("texto"); // "texto" | "audio"
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcripcion, setTranscripcion] = useState("");
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recognitionRef = useRef(null);

  // --- Progreso del formulario ---
  useEffect(() => {
    let total = 6;
    let completados = 0;
    if (form.titulo.trim()) completados++;
    if (form.descripcion.trim()) completados++;
    if (form.tipo) completados++;
    if (form.prioridad) completados++;
    if (form.victimas.some(v => v.nombre && v.dni)) completados++;
    if (form.ubicacion) completados++;
    setProgreso(Math.round((completados / total) * 100));
  }, [form]);

  // --- Cambios en inputs ---
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMensajeGamificado("¡Buen avance! 🎯");
    setTimeout(() => setMensajeGamificado(""), 1200);
  };

  const handleVictimaChange = (index, e) => {
    const nuevasVictimas = [...form.victimas];
    nuevasVictimas[index][e.target.name] = e.target.value;
    setForm({ ...form, victimas: nuevasVictimas });
    setMensajeGamificado("Protegiendo a los ciudadanos 🛡️");
    setTimeout(() => setMensajeGamificado(""), 1200);
  };

  const agregarVictima = () => {
    setForm({ ...form, victimas: [...form.victimas, { nombre: "", dni: "" }] });
    setMensajeGamificado("¡Nueva víctima añadida ✨!");
    setTimeout(() => setMensajeGamificado(""), 1200);
  };

  // --- Obtener ubicación con precisión (GPS/Wi-Fi/IP) ---
  const obtenerUbicacion = () => {
    if (!navigator.geolocation) {
      alert("Tu navegador no soporta geolocalización");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = position.coords.accuracy;
        const altitude = position.coords.altitude || null;
        const altitudeAccuracy = position.coords.altitudeAccuracy || null;
        const heading = position.coords.heading || null;
        const speed = position.coords.speed || null;

        setCoords({ lat, lng });
        setForm((prev) => ({
          ...prev,
          ubicacion: `${lat},${lng}`,
          geoData: { lat, lng, accuracy, altitude, altitudeAccuracy, heading, speed },
        }));

        setMensajeGamificado("¡Ubicación registrada! 📍");
        setTimeout(() => setMensajeGamificado(""), 1200);
      },
      (err) => {
        alert("No se pudo obtener la ubicación: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // --- Grabación audio + speech-to-text ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
      };

      mediaRecorderRef.current.start();

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.lang = "es-ES";
        recognitionRef.current.interimResults = true;
        recognitionRef.current.continuous = true;

        recognitionRef.current.onresult = (event) => {
          let texto = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            texto += event.results[i][0].transcript;
          }
          setTranscripcion(texto);

          // Rellenar campos automáticamente
          setForm((prev) => {
            const frases = texto.split(/[.?!]/).map(f => f.trim()).filter(Boolean);
            const titulo = frases[0] || prev.titulo || "Caso sin título";
            const descripcion = texto || prev.descripcion || "Sin descripción";

            let tipo = prev.tipo;
            if (/robo|hurto|saqueo/i.test(texto)) tipo = "Robo";
            else if (/desaparición|perdido|extraviado/i.test(texto)) tipo = "Desaparicion";
            else if (/fraude|estafa/i.test(texto)) tipo = "Fraude";
            else if (/delito/i.test(texto)) tipo = "DelitoComplejo";

            let prioridad = prev.prioridad;
            if (/urgente|inmediato|rápido/i.test(texto)) prioridad = "Alta";
            else if (/importante/i.test(texto)) prioridad = "Media";
            else prioridad = "Baja";

            let victimas = prev.victimas;
            const nombresDetectados = texto.match(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g);
            if (nombresDetectados && nombresDetectados.length > 0) {
              victimas = nombresDetectados.map(nombre => ({ nombre, dni: "00000000" }));
            } else if (!victimas || victimas.length === 0 || victimas.every(v => !v.nombre)) {
              victimas = [{ nombre: "Desconocido", dni: "00000000" }];
            }

            return { ...prev, titulo, descripcion, tipo, prioridad, victimas };
          });
        };

        recognitionRef.current.start();
      }

      setRecording(true);
    } catch (err) {
      alert("No se pudo acceder al micrófono");
      console.error(err);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    if (recognitionRef.current) recognitionRef.current.stop();
    setRecording(false);
  };

  // --- Enviar caso ---
  const enviarCaso = async (e) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user._id) {
        alert("Usuario no autenticado");
        return;
      }

      const titulo = form.titulo || "Caso sin título";
      const descripcion = form.descripcion || "Sin descripción";
      const tipo = form.tipo || "Robo";
      const prioridad = form.prioridad || "Media";
      const ubicacion = form.ubicacion || "No especificada";
      const victimas = form.victimas.length > 0
        ? form.victimas.map(v => ({ nombre: v.nombre || "Desconocido", dni: v.dni || "00000000" }))
        : [{ nombre: "Desconocido", dni: "00000000" }];

      let res;
      if (modoMensaje === "audio" && audioBlob) {
        const formData = new FormData();
        formData.append("userId", user._id);
        formData.append("titulo", titulo);
        formData.append("descripcion", descripcion);
        formData.append("tipo", tipo);
        formData.append("prioridad", prioridad);
        formData.append("ubicacion", ubicacion);
        formData.append("victimas", JSON.stringify(victimas));
        formData.append("audio", audioBlob, "mensaje.webm");
        if (form.geoData) formData.append("geoData", JSON.stringify(form.geoData));

        res = await fetch("http://localhost:5000/api/enviar-caso-audio", { method: "POST", body: formData });
      } else {
        res = await fetch("http://localhost:5000/api/enviar-caso", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ titulo, userId: user._id, descripcion, tipo, prioridad, ubicacion, victimas, geoData: form.geoData }),
        });
      }

      const data = await res.json();
      if (data.ok) {
        alert("¡Caso enviado! 🚓 Gracias por tu colaboración");
        navigate("/menu-ciudadano");
      } else {
        alert("Error al enviar el caso: " + data.message);
      }
    } catch (err) {
      alert("Error de conexión con el servidor");
      console.error(err);
    }
  };

  return (
    <div className="enviarCasos-bg">
      <NavbarCiudadano />
      <div className="enviarCasos-layout">
        <div className="form-scroll">
          <div className="form-container">
            <h2 className="form-title">{t("pageTitle")}</h2>

            {/* Selector Texto / Audio */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
              <button
                type="button"
                className="btn-agregar-victima"
                style={{
                  flex: 1,
                  background: modoMensaje === "texto" ? "#00bfff" : "#0a1a40",
                  color: modoMensaje === "texto" ? "#000" : "#00bfff",
                }}
                onClick={() => setModoMensaje("texto")}
              >
                {t("modoTexto")}
              </button>
              <button
                type="button"
                className="btn-agregar-victima"
                style={{
                  flex: 1,
                  background: modoMensaje === "audio" ? "#00bfff" : "#0a1a40",
                  color: modoMensaje === "audio" ? "#000" : "#00bfff",
                }}
                onClick={() => setModoMensaje("audio")}
              >
                {t("modoAudio")}
              </button>
            </div>

            {/* Formulario de texto */}
            {modoMensaje === "texto" && (
              <form className="form-caso" onSubmit={enviarCaso}>
                <label>{t("titulo")}</label>
                <input type="text" name="titulo" value={form.titulo} onChange={handleChange} required placeholder={t("tituloPlaceholder")} />

                <label>{t("descripcion")}</label>
                <textarea name="descripcion" rows="3" value={form.descripcion} onChange={handleChange} placeholder={t("descripcionPlaceholder")} />

                <label>{t("tipo")}</label>
                <select name="tipo" value={form.tipo} onChange={handleChange}>
                  {t("tipoOpciones").map(opt => <option key={opt}>{opt}</option>)}
                </select>

                <label>{t("prioridad")}</label>
                <select name="prioridad" value={form.prioridad} onChange={handleChange}>
                  {t("prioridadOpciones").map(opt => <option key={opt}>{opt}</option>)}
                </select>

                <h3 className="form-subtitle">{t("victimasTitle")}</h3>
                {form.victimas.map((v, i) => (
                  <div key={i} className="victima-box fadeIn">
                    <input type="text" name="nombre" placeholder={t("nombre")} value={v.nombre} onChange={(e) => handleVictimaChange(i, e)} required />
                    <input type="text" name="dni" placeholder={t("dni")} value={v.dni} onChange={(e) => handleVictimaChange(i, e)} required />
                  </div>
                ))}
                <button type="button" className="btn-agregar-victima" onClick={agregarVictima}>{t("añadirVictima")}</button>

                <h3 className="form-subtitle">{t("ubicacionTitle")}</h3>
                <button type="button" className="btn-agregar-victima" onClick={obtenerUbicacion}>{t("obtenerUbicacion")}</button>

                {coords.lat !== 0 && (
                  <iframe
                    title="mapa"
                    width="100%"
                    height="200"
                    style={{ marginTop: "10px", borderRadius: "12px" }}
                    src={`https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`}
                  ></iframe>
                )}
                <div className="aviso-legal" style={{
                  backgroundColor: "#0593ff",
                  padding: "10px",
                  borderRadius: "8px",
                  marginBottom: "20px",
                  color: "rgb(255, 255, 255)"
                }}>
                  ⚠️ {t("avisoLegalText")}
                </div>

                <button type="submit" className="btn-enviar-caso">{t("enviar")}</button>
              </form>
            )}

            {/* Formulario de audio */}
            {modoMensaje === "audio" && (
              <div className="fadeIn" style={{ marginTop: "10px" }}>
                <label>{t("grabarAudio")}</label>
                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                  {!recording && <button className="btn-agregar-victima" type="button" onClick={startRecording}>{t("grabarAudio")}</button>}
                  {recording && <button className="btn-agregar-victima" type="button" onClick={stopRecording} style={{ background: "#ff4d4d", color: "#000" }}>{t("detenerAudio")}</button>}
                </div>

                {audioBlob && (
                  <div style={{ marginTop: "10px" }}>
                    <audio controls src={URL.createObjectURL(audioBlob)} />
                    <p style={{ color: "#00bfff", marginTop: "5px" }}>{t("transcripcion")}: {transcripcion}</p>
                    <div className="aviso-legal" style={{
                      backgroundColor: "#0593ff",
                      padding: "10px",
                      borderRadius: "8px",
                      marginBottom: "20px",
                      color: "rgb(255, 255, 255)"
                    }}>
                      ⚠️ {t("avisoLegalText")}
                    </div>

                    <button type="button" className="btn-enviar-caso" style={{ marginTop: "10px" }} onClick={enviarCaso}>{t("enviar")}</button>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      <div className="imagen-lateral">
        <img src="images/section1.png" alt="Seguridad ciudadana" className="imagen-fondo" />
      </div>
    </div>
  );
}

export default EnviarCaso;
