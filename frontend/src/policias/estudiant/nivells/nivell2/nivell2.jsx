import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavbarPolicia from "../../../../menu-componentePolicia/NavbarPolicia.jsx";
import "./nivell.css";
import "./nivel1/nivel1.css";
import { startGame } from "./nivel1/nivel1.js";

function Nivell2() {
  const [niveles, setNiveles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [Iniciarnivel1, setIniciarnivel1] = useState(null);
  const [terminado, setTerminado] = useState(false);
  const navigate = useNavigate();

const completarNivel1 = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch("http://localhost:5000/api/niveles/mapa2/completar-nivel1", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ nivel: 1, mapa: 2 }),
    });

    const data = await response.json(); // 👈 IMPORTANTE

    console.log("RESPUESTA BACKEND:", data);

    if (data.puntosGanados === 0) {
  alert("⚠️ Este nivel ya lo habías completado");
} else {
  alert(
    `🎉 Nivel completado!\n\n+${data.puntosGanados} puntos\n+${data.xpGanado} XP`
  );
}
    // cerrar juego
    setIniciarnivel1(null);
    setTerminado(false);
    navigate("/policias/MapadeNiveles");

  } catch (error) {
    console.error(error);
  }
};

  // Escuchar cuando el juego termina con éxito
  useEffect(() => {
    window.onGameEnd = () => {
      setTerminado(true);
    };

    return () => {
      window.onGameEnd = null;
    };
  }, []);

  // Cuando terminado cambia a true, enviar datos y cerrar
  useEffect(() => {
    if (terminado) {
      completarNivel1();
    }
  }, [terminado]);

  // FETCH NIVELES
  useEffect(() => {
    const fetchNiveles = async () => {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/niveles?mapa=2", {
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      const data = await response.json();
      setNiveles(data);
      setLoading(false);
    };

    fetchNiveles();
  }, []);

  const nivel1 = niveles.find((n) => n.nivel === 1);
  const nivel1Completado = nivel1?.completado === true;

  const posicionesNiveles = {
    1: { top: "54%", left: "23%" },
    2: { top: "30%", left: "70%" },
  };

  function handleClickNivel(nivel) {
    if (nivel.nivel === 1) {
      setIniciarnivel1(nivel);
    }
  }

  if (loading) return null;
  if (error) return <p>{error}</p>;

  return (
    <div className="home-policia">
      <NavbarPolicia />

      <div className="mapa2-container">
        <img src="/images/nivell1.png" className="mapa2-fondo" />

        {niveles.map((nivel) => {
          const pos = posicionesNiveles[nivel.nivel] ?? { top: "50%", left: "50%" };
          const desbloqueado = nivel.nivel === 1 ? true : nivel1Completado;

          return (
            <div
              key={nivel._id}
              className={`mapa2-circle ${desbloqueado ? "desbloqueado" : "bloqueado"}`}
              style={{ top: pos.top, left: pos.left }}
              onClick={() => desbloqueado && handleClickNivel(nivel)}
            >
              <span>{nivel.nivel}</span>
            </div>
          );
        })}
      </div>

      {/* JUEGO NIVEL 1 (MODAL) */}
      {Iniciarnivel1 && (
        <div id="game-root">
          <div className="scan-line" />
          <div className="hud">
            <div className="hud-title"><div></div></div>
            <div className="hud-stats">
              <div className="stat">
                <span className="stat-label"></span>
                <span className="stat-val" id="hud-round">1/4</span>
              </div>
              <div className="stat">
                <span className="stat-label"></span>
                <div className="lives" id="hud-lives">
                  <div className="heart" />
                  <div className="heart" />
                  <div className="heart" />
                </div>
              </div>
              <div className="stat">
                <span className="stat-label"></span>
                <span className="stat-val" id="hud-score">000</span>
              </div>
            </div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" id="prog-fill" style={{ width: "25%" }} />
          </div>
          <div className="round-dots" id="round-dots">
            <div className="round-dot active" />
            <div className="round-dot" />
            <div className="round-dot" />
            <div className="round-dot" />
          </div>
          <div className="phase-label" id="phase-label">
            OBSERVA EL PATRÓN — <span id="phase-time">3</span>s
          </div>
          <div className="countdown" id="countdown" />
          <div className="grid-container">
            <div className="grid" id="main-grid" />
          </div>
          <div className="msg-box" id="msg-box">
            Memoriza las posiciones activas...
          </div>
          <button className="btn" id="main-btn" style={{ display: "none" }}>
            CONFIRMAR PATRÓN
          </button>
          <div className="screen-overlay" id="start-screen">
            <div className="overlay-title">HACK_BREACH</div>
            <div className="overlay-sub">
              El sistema de seguridad ha sido comprometido.
              <br />
              Replica el patrón de nodos activos para
              <br />
              neutralizar el ataque.
              <br />
              <br />4 rondas · 3 intentos por ronda
            </div>
            <button className="btn" onClick={() => startGame()}>
              INICIAR Encriptación
            </button>
          </div>
          <div className="screen-overlay" id="end-screen" style={{ display: "none" }}>
            <div className="overlay-title" id="end-title">ACCESO DENEGADO</div>
            <div className="overlay-sub" id="end-sub" />
            <button className="btn" onClick={() => window.startGame?.()}>
              HACER DE NUEVO
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Nivell2;