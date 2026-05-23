import React, { useEffect, useState, useRef } from "react";
import NavbarPolicia from "../../menu-componentePolicia/NavbarPolicia.jsx";
import "./home.css";
import { useLanguage } from "../language/language.js";

function MenuPolicia() {
  const { t } = useLanguage("MenuPolicia");
  const [ranking, setRanking] = useState([]);
  const [badgeUsuario] = useState(localStorage.getItem("badge") || "");
  const [message, setMessage] = useState("");
  const [enTurno, setEnTurno] = useState(false);
  const [inputBadge, setInputBadge] = useState(localStorage.getItem("badge") || "");
  const [miPolicia, setMiPolicia] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentNews, setCurrentNews] = useState(0);
  const [prevNews, setPrevNews] = useState(null);
  const intervalRef = useRef(null);
  const [totalIncidentes, setTotalIncidentes] = useState(0);
  const [avanceFormacion, setAvanceFormacion] = useState(0);
  const [casos, setCasos] = useState([]);
  const [patrullasActivas, setPatrullasActivas] = useState([]);
  const noticias = [
    {
      title: "🚓 Patrullaje Inteligente 2.0",
      text: "Nuestras patrullas usan IA para anticipar incidentes y mejorar la seguridad ciudadana.",
      img: "/images/noticia1.png",
      tag: "TECNOLOGÍA"
    },
    {
      title: "🌙 Operativo Nocturno Exitoso",
      text: "Detuvimos a 5 sospechosos y prevenimos 3 incidentes en la última noche de patrulla.",
      img: "/images/noticia2.png",
      tag: "OPERATIVO"
    },
    {
      title: "🏅 Agentes de Élite Reconocidos",
      text: "Felicitamos a nuestros oficiales por su destacada labor y compromiso con la comunidad.",
      img: "/images/noticia3.png",
      tag: "RECONOCIMIENTO"
    },
    {
      title: "🚨 Alerta Ciudadana",
      text: "Se ha activado un sistema de notificación rápida para emergencias en tu zona.",
      img: "/images/noticia4.png",
      tag: "ALERTA"
    },
    {
      title: "🤖 Innovación en Seguridad",
      text: "Nuevos drones patrullan los barrios críticos, mejorando la vigilancia sin afectar a la comunidad.",
      img: "/images/noticia5.png",
      tag: "INNOVACIÓN"
    },
    {
      title: "💡 Consejos de Prevención",
      text: "Aprende cómo proteger tu hogar y tu vecindario con nuestras guías prácticas de seguridad.",
      img: "/images/noticia6.png",
      tag: "PREVENCIÓN"
    }
  ];

useEffect(() => {
  const unlocked =
    JSON.parse(localStorage.getItem("unlockedLevels")) ||
    JSON.parse(localStorage.getItem("nivelesDesbloqueados")) ||
    [1];

  const porcentaje = calcularAvanceFormacion(unlocked, 4);
  setAvanceFormacion(porcentaje);
}, []);

const esMismoDia = (date) => {
  const hoy = new Date();

  const d = new Date(date);

  return (
    d.getDate() === hoy.getDate() &&
    d.getMonth() === hoy.getMonth() &&
    d.getFullYear() === hoy.getFullYear()
  );
};

const entroAntesDeLas9 = (date) => {
  const d = new Date(date);

  // hora España (Europe/Madrid)
  const horaMadrid = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    hour12: false,
  }).format(d);

  return parseInt(horaMadrid) < 9;
};

const calcularAvanceFormacion = (niveles = []) => {
  if (!Array.isArray(niveles)) return 0;

  const unicos = [...new Set(niveles)];

  const progreso = (unicos.length / 50) * 100;

  return Math.min(Math.round(progreso), 100);
};

  const quickActions = [
    { icon: "📋", label: "Registrar Incidente", desc: "Nuevo parte oficial" },
    { icon: "📍", label: "Ver Mapa en Vivo", desc: "Patrullas activas" },
    { icon: "📁", label: "Mis Informes", desc: "Historial completo" },
    { icon: "🔔", label: "Alertas Activas", desc: "Zonas de riesgo" },
    { icon: "💬", label: "Radio Interna", desc: "Canal de voz" },
    { icon: "⚙️", label: "Configuración", desc: "Perfil y ajustes" },
  ];

  const liveIncidents = [
    { type: "🟡", label: "Disturbio menor", zona: "Zona Norte", time: "Hace 3 min", status: "activo" },
    { type: "🔴", label: "Accidente vial", zona: "Av. Central", time: "Hace 8 min", status: "urgente" },
    { type: "🟢", label: "Llamada resuelta", zona: "Zona Sur", time: "Hace 15 min", status: "resuelto" },
    { type: "🟡", label: "Robo reportado", zona: "Mercado Viejo", time: "Hace 21 min", status: "activo" },
  ];
    const casosResueltos = casos.filter(
  c => c.estado?.toLowerCase() === "resuelto"
).length;

const porcentajeResueltos =
  totalIncidentes > 0
    ? Math.round((casosResueltos / totalIncidentes) * 10)
    : 0;

const globalStats = [
  { label: "Patrullas activas", value: patrullasActivas.length, icon: "🚓", color: "cyan" },
  { label: "Incidentes totales", value: totalIncidentes, icon: "📋", color: "gold" },
  { label: "Casos resueltos", value: `${porcentajeResueltos}%`, icon: "✅", color: "green" },
  { label: "Avance formación", value: `${avanceFormacion}%`, icon: "🎓", color: "blue" },
];
useEffect(() => {
  fetch("http://localhost:5000/api/policia/ranking")
    .then(res => res.json())
    .then(data => setRanking(data))
    .catch(() => setRanking([]));
}, []);

useEffect(() => {
  fetch("http://localhost:5000/api/policia/patrullas-activas", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  })
    .then(res => res.json())
    .then(data => setPatrullasActivas(data.policias || []))
    .catch(() => setPatrullasActivas([]));
}, []);
 

useEffect(() => {
  const fetchCasos = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/policia/casos", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      const lista = data.casos || [];
      

      setCasos(lista);               // 👈 IMPORTANTE
      setTotalIncidentes(lista.length);

    } catch (err) {
      console.error("Error al cargar casos:", err);
      setCasos([]);
      setTotalIncidentes(0);
    }
  };

  fetchCasos();
}, []);

  useEffect(() => {
    if (!badgeUsuario) return;
    fetch(`http://localhost:5000/api/policia/estado?badge=${badgeUsuario}`)
      .then(res => res.json())
      .then(data => setEnTurno(Boolean(data.enTurno)))
      .catch(() => setEnTurno(false));
  }, [badgeUsuario]);

  useEffect(() => {
    if (!badgeUsuario) { setMiPolicia(null); return; }
    const fetchMiPolicia = async () => {
      setMiPolicia(null);
      try {
        const token = localStorage.getItem("token");
        if (!token) { setMiPolicia({ error: true, notFound: false }); return; }
        const res = await fetch("http://localhost:5000/api/policia/me", {
          headers: { Authorization: "Bearer " + token }
        });
        if (res.status === 404) { setMiPolicia({ error: true, notFound: true }); return; }
        if (!res.ok) throw new Error("Error del servidor");
        const data = await res.json();
        setMiPolicia(data);
      } catch (err) {
        console.error(err);
        setMiPolicia({ error: true, notFound: false });
      }
    };
    fetchMiPolicia();
  }, []);

  const handleFichar = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!inputBadge) { setMessage("Introduce tu código de placa"); return; }
    try {
      const res = await fetch("http://localhost:5000/api/policia/fichar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ badge: inputBadge }),
      });
      const data = await res.json();
      setMessage(data.message);
      const turnoRes = await fetch(`http://localhost:5000/api/policia/estado?badge=${inputBadge}`);
      const turnoData = await turnoRes.json();
      setEnTurno(Boolean(turnoData.enTurno));
    } catch (err) {
      console.error(err);
      setMessage("Error de conexión con el servidor");
    }
  };

  const handleFicharSalida = async () => {
    setMessage("");
    if (!inputBadge) { setMessage("Error: código de placa desconocido"); return; }
    try {
      const res = await fetch("http://localhost:5000/api/policia/fichar-salida", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ badge: inputBadge }),
      });
      const data = await res.json();
      setMessage(data.message);
      setEnTurno(false);
    } catch (err) {
      console.error(err);
      setMessage("Error de conexión con el servidor");
    }
  };

  const goToSlide = (idx) => {
    setPrevNews(currentNews);
    setCurrentNews(idx);
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    intervalRef.current = setInterval(() => {
      setCurrentNews(prev => (prev + 1) % noticias.length);
    }, 15000);
  };

  useEffect(() => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      setCurrentNews((prev) => (prev + 1) % noticias.length);
    }, 15000);
    return () => { clearInterval(intervalRef.current); intervalRef.current = null; };
  }, []);

  return (
    <div className="home-policia">
      <NavbarPolicia />

      {/* BANNER */}
      <section className="banner">
        <img src="/images/bannerPolicias.png" alt="Police patrol in city" />
        <div className="banner-overlay" />
        <div className="banner-content">
          <div className="banner-left">
            <img src="/images/logoPDDC.png" alt="Police Simulator Logo" className="banner-logo" />
            <button className="futuristic-button">{t("bannerboton")}</button>
          </div>
        </div>
      </section>

      {/* GLOBAL STATS BAR */}
      <section className="global-stats-bar">
        {globalStats.map((s, i) => (
          <div key={i} className={`global-stat-item stat-color-${s.color}`}>
            <span className="gstat-icon">{s.icon}</span>
            <div className="gstat-info">
              <span className="gstat-value">{s.value}</span>
              <span className="gstat-label">{s.label}</span>
            </div>
          </div>
        ))}
      </section>

      {/* NEWS SLIDER */}
      <section className="noticias-seccion">
        <h2 className="section-title">📰 Noticias recientes</h2>
        <div className="news-slider-wrapper">
          <div className="news-slider">
            {noticias.map((n, i) => (
              <div key={i} className={`news-slide ${i === currentNews ? "active" : ""}`}>
                <img src={n.img} alt={n.title} />
                <div className="news-overlay">
                  <span className="news-tag">{n.tag}</span>
                  <h3>{n.title}</h3>
                  <p>{n.text}</p>
                </div>
              </div>
            ))}

            {/* Prev/Next arrows */}
            <button
              className="slider-arrow slider-prev"
              onClick={() => goToSlide((currentNews - 1 + noticias.length) % noticias.length)}
            >‹</button>
            <button
              className="slider-arrow slider-next"
              onClick={() => goToSlide((currentNews + 1) % noticias.length)}
            >›</button>

            {/* Dots */}
            <div className="slider-dots">
              {noticias.map((_, i) => (
                <button
                  key={i}
                  className={`slider-dot ${i === currentNews ? "active" : ""}`}
                  onClick={() => goToSlide(i)}
                />
              ))}
            </div>
          </div>

          {/* Thumbnails sidebar */}
          <div className="news-thumbs">
            {noticias.map((n, i) => (
              <div
                key={i}
                className={`news-thumb ${i === currentNews ? "active" : ""}`}
                onClick={() => goToSlide(i)}
              >
                <img src={n.img} alt={n.title} />
                <div className="news-thumb-info">
                  <span className="news-thumb-tag">{n.tag}</span>
                  <span className="news-thumb-title">{n.title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACCIONES RÁPIDAS */}
      <section className="quick-actions-seccion">
        <h2 className="section-title">⚡ Acciones rápidas</h2>
        <div className="quick-actions-grid">
          {quickActions.map((a, i) => (
            <button key={i} className="quick-action-card">
              <span className="qa-icon">{a.icon}</span>
              <span className="qa-label">{a.label}</span>
              <span className="qa-desc">{a.desc}</span>
            </button>
          ))}
        </div>
      </section>

      {/* MIS ESTADÍSTICAS Y MEDALLAS */}
      <section className="tusPuntuaciones">
        <div className="stats-medallas-grid">
          <div className="dashboard-card my-stats-card">
            <h3 className="card-title">👮 Mis estadísticas</h3>
            {miPolicia === null ? (
              <div className="loading-container">
                <div className="loader"></div>
                <p className="loading-text">Cargando tus datos...</p>
              </div>
            ) : miPolicia.error ? (
              <p className="loading-text">
                {miPolicia.notFound ? "No se encontró tu usuario. Verifica tu placa." : "Error al cargar tus datos."}
              </p>
            ) : (
              <div className="my-stats-content">
                <div className="my-stats-avatar">
                <img
                  src={
                    miPolicia?.fotoPerfil
                      ? (miPolicia.fotoPerfil.startsWith("http")
                          ? miPolicia.fotoPerfil
                          : `http://localhost:5000${miPolicia.fotoPerfil}`)
                      : "/images/default-profile.png"
                  }
                  alt="Perfil policía"
                />                  
                <span className={`status-dot ${miPolicia.horaentrada ? "on" : "off"}`} />
                </div>
                <div className="my-stats-info">
                  <span className="my-name">{miPolicia.nombre}</span>
                  <span className="my-badge">🪪 Placa: {miPolicia.badge}</span>
                  <span className="my-rank">🎖️ Rango: {miPolicia.rango}</span>
                  <span className="my-unit">🏢 Unidad: {miPolicia.unit}</span>
                  <span className="my-years">🗓️ {miPolicia.years} años en servicio</span>
                  <div className="my-stats-grid">
                    <div className="stat-box">
                      <span className="stat-label">Nivel</span>
                      <span className="stat-value">{miPolicia.nivel ?? 0}</span>
                    </div>
                    <div className="stat-box">
                      <span className="stat-label">Racha</span>
                      <span className="stat-value">🔥 {miPolicia.racha ?? 0}</span>
                    </div>
                    <div className="stat-box">
                      <span className="stat-label">Puntos</span>
                      <span className="stat-value puntos">{miPolicia.puntos ?? 0}</span>
                    </div>
                    <div className="stat-box">
                      <span className="stat-label">XP</span>
                      <span className="stat-value xp">{miPolicia.xp ?? 0}</span>
                    </div>
                  </div>
                  {miPolicia.titulos?.length > 0 && (
                    <div className="my-titulos">
                      <span className="titulos-label">🏅 Títulos obtenidos</span>
                      <div className="titulos-list">
                        {miPolicia.titulos.map((titulo, i) => (
                          <span key={i} className="titulo-badge">{titulo}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="dashboard-card medallas-card">
            <h3 className="card-title">🎖️ Medallas</h3>
            {miPolicia === null ? (
              <div className="loading-container">
                <div className="loader"></div>
                <p className="loading-text">Cargando medallas...</p>
              </div>
            ) : miPolicia.error ? (
              <p className="loading-text">Error al cargar medallas</p>
            ) : miPolicia.medallasFull?.length > 0 ? (
              <div className="medallas-list">
                {miPolicia.medallasFull.map((m, i) => (
                  <div key={i} className={`medalla-item ${m.rareza}`}>
                    <img src={m.img} className="medalla-img" alt={m.descripcion} />
                    <span className="medalla-name">{m.descripcion}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="medallas-empty-container">
                <div className="medallas-locked-row">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="medalla-locked">🔒</div>
                  ))}
                </div>
                <p className="medallas-empty">Aún no tienes medallas.</p>
                <p className="medallas-hint">Completa niveles y misiones para desbloquearlas.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* INCIDENTES EN VIVO */}
      <section className="incidents-seccion">
        <h2 className="section-title">🔴 Actividad en tiempo real</h2>
        <div className="incidents-grid">
          <div className="incidents-feed">
            {liveIncidents.map((inc, i) => (
              <div key={i} className={`incident-row incident-${inc.status}`}>
                <span className="incident-type">{inc.type}</span>
                <div className="incident-info">
                  <span className="incident-label">{inc.label}</span>
                  <span className="incident-zona">{inc.zona}</span>
                </div>
                <span className="incident-time">{inc.time}</span>
                <span className={`incident-badge badge-${inc.status}`}>
                  {inc.status === "activo" ? "EN CURSO" : inc.status === "urgente" ? "URGENTE" : "RESUELTO"}
                </span>
              </div>
            ))}
          </div>
          <div className="incidents-summary">
            <div className="inc-summary-item">
              <span className="inc-s-num red">4</span>
              <span className="inc-s-label">Activos</span>
            </div>
            <div className="inc-summary-item">
              <span className="inc-s-num gold">1</span>
              <span className="inc-s-label">Urgentes</span>
            </div>
            <div className="inc-summary-item">
              <span className="inc-s-num green">3</span>
              <span className="inc-s-label">Resueltos hoy</span>
            </div>
            <p className="inc-summary-note">⏱ Actualizado hace 1 min</p>
          </div>
        </div>
      </section>

      {/* SIDEBAR TOGGLE */}
      <button
        className={`toggle-sidebar-btn ${sidebarOpen ? "open" : "closed"}`}
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? ">" : "<"}
      </button>

      <div className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-card">
          <h3 className="card-title">⏱️ {enTurno ? t("shiftTitleEnd") : t("shiftTitleStart")}</h3>
          <div className="shift-status-bar">
            <span className={`status-dot ${enTurno ? "on" : "off"}`} />
            <span className="status-label">{enTurno ? "En servicio" : "Fuera de servicio"}</span>
          </div>
          <p className="shift-subtitle">{t("shiftSubtitle")}</p>
          {!enTurno ? (
            <form className="shift-form" onSubmit={handleFichar}>
              <input
                type="text"
                placeholder={t("badgePlaceholder")}
                className="shift-input"
                value={inputBadge}
                onChange={(e) => setInputBadge(e.target.value)}
                required
              />
              <button className="shift-button">{t("startShift")}</button>
            </form>
          ) : (
            <button className="shift-button danger" onClick={handleFicharSalida}>
              {t("endShift")}
            </button>
          )}
          {message && <p className="shift-message">{message}</p>}
        </div>

        <div className="sidebar-card ranking-sidebar">
          <h3 className="card-title">🏆 {t("rankingTitle")}</h3>
          <ul className="ranking-list compact">
            {ranking.length === 0 ? (
              <li className="ranking-empty">{t("rankingEmpty")}</li>
            ) : (
              ranking.slice(0, 5).map((p, i) => {
                const isMe = p.badge === badgeUsuario;
                return (
                  <li key={p._id} className={`ranking-item compact ${isMe ? "me" : ""}`}>
                    <span className={`rank top-${i + 1}`}>#{i + 1}</span>
                    <img
                      className="ranking-avatar small"
                      src={
                        p.fotoPerfil
                          ? (p.fotoPerfil.startsWith("http")
                              ? p.fotoPerfil
                              : `http://localhost:5000${p.fotoPerfil}`)
                          : "/images/default-profile.png"
                      }
                      alt={p.nombre}
                    />
                    <div className="ranking-info">
                      <span className="name">{p.nombre} {isMe && " (Tú)"}</span>
                      <span className="points">⭐ {p.puntos ?? 0}</span>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </div>

      <footer className="footer">© 2025 Portal Ciudadano | Policía Local</footer>
    </div>
  );
}

export default MenuPolicia;