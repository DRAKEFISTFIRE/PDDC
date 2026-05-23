import React, { useState, useEffect } from "react";
import NavbarPolicia from "../../menu-componentePolicia/NavbarPolicia.jsx";
import axios from "axios";
import "./perfil.css";

const translations = {
  es: {
    mision: "Misión", cargar: "Cargando...", guardarCambios: "Guardar cambios",
    tusTramites: "Tus trámites", denunciasEnviadas: "Denuncias enviadas",
    denunciasRecibidas: "Denuncias recibidas",
    campos: {
      adrecaNova: "Dirección nueva", adrecaAntiga: "Dirección antigua", adreca: "Dirección",
      dataAlta: "Fecha de alta", dataCanvi: "Fecha de cambio", motiu: "Motivo",
      tipusTramit: "Tipo de trámite", nomFill: "Nombre del hijo", cognomsFill: "Apellidos del hijo",
      dataNaixement: "Fecha de nacimiento", oficina: "Oficina", sexe: "Sexo",
      nomPare: "Nombre del padre", nomMare: "Nombre de la madre", hospital: "Hospital",
      observacions: "Observaciones", destinatario: "Destinatario", descripcion: "Descripción",
      estado: "Estado", fecha: "Fecha", remitente: "Remitente",
      nombreDenunciado: "Denunciado", nombreDenunciante: "Denunciante",
      dniDenunciante: "DNI denunciante", dniDenunciado: "DNI denunciado",
      nombre: "Nombre", apellido: "Apellido", correo: "Correo", dni: "DNI",
      telefono: "Teléfono", direccion: "Dirección", fechaNacimiento: "Fecha de nacimiento",
      badge: "Placa", rank: "Rango", unit: "Unidad", years: "Años de servicio",
      nivel: "Nivel", xp: "Experiencia", puntos: "Puntos", racha: "Racha",
      casosResueltos: "Casos resueltos", horaentrada: "Hora de entrada",
      medallas: "Medallas", titulos: "Títulos", rol: "Rol"
    }
  },
  ca: {
    mision: "Missió", cargar: "Carregant...", guardarCambios: "Guardar canvis",
    tusTramites: "Els teus tràmits", denunciasEnviadas: "Denúncies enviades",
    denunciasRecibidas: "Denúncies rebudes",
    campos: {
      adrecaNova: "Adreça nova", adrecaAntiga: "Adreça antiga", adreca: "Adreça",
      dataAlta: "Data d'alta", dataCanvi: "Data de canvi", motiu: "Motiu",
      tipusTramit: "Tipus de tràmit", nomFill: "Nom del fill", cognomsFill: "Cognoms del fill",
      dataNaixement: "Data de naixement", oficina: "Oficina", sexe: "Sexe",
      nomPare: "Nom del pare", nomMare: "Nom de la mare", hospital: "Hospital",
      observacions: "Observacions", destinatario: "Destinatari", descripcion: "Descripció",
      estado: "Estat", fecha: "Data", remitente: "Remitent",
      nombreDenunciado: "Denunciat", nombreDenunciante: "Denunciant",
      dniDenunciante: "DNI denunciant", dniDenunciado: "DNI denunciat",
      nombre: "Nom", apellido: "Cognoms", correo: "Correu", dni: "DNI",
      telefono: "Telèfon", direccion: "Adreça", fechaNacimiento: "Data de naixement",
      badge: "Xip", rank: "Rang", unit: "Unitat", years: "Anys de servei",
      nivel: "Nivell", xp: "Experiència", puntos: "Punts", racha: "Ràfega",
      casosResueltos: "Casos resolts", horaentrada: "Hora d'entrada",
      medallas: "Medalles", titulos: "Títols", rol: "Rol"
    }
  },
  en: {
    mision: "Mission", cargar: "Loading...", guardarCambios: "Save changes",
    tusTramites: "Your procedures", denunciasEnviadas: "Sent complaints",
    denunciasRecibidas: "Received complaints",
    campos: {
      adrecaNova: "New address", adrecaAntiga: "Old address", adreca: "Address",
      dataAlta: "Registration date", dataCanvi: "Change date", motiu: "Reason",
      tipusTramit: "Procedure type", nomFill: "Child's name", cognomsFill: "Child's surname",
      dataNaixement: "Birth date", oficina: "Office", sexe: "Sex",
      nomPare: "Father's name", nomMare: "Mother's name", hospital: "Hospital",
      observacions: "Observations", destinatario: "Recipient", descripcion: "Description",
      estado: "Status", fecha: "Date", remitente: "Sender",
      nombreDenunciado: "Accused", nombreDenunciante: "Complainant",
      dniDenunciante: "Complainant DNI", dniDenunciado: "Accused DNI",
      nombre: "First name", apellido: "Last name", correo: "Email", dni: "DNI",
      telefono: "Phone", direccion: "Address", fechaNacimiento: "Birth date",
      badge: "Badge", rank: "Rank", unit: "Unit", years: "Years of service",
      nivel: "Level", xp: "Experience", puntos: "Points", racha: "Streak",
      casosResueltos: "Resolved cases", horaentrada: "Entry time",
      medallas: "Medals", titulos: "Titles", rol: "Role"
    }
  }
};

const camposGrupos = [
  { titulo: "👤 Identificación", icono: "id", campos: ["nombre", "apellido", "dni", "fechaNacimiento"] },
  { titulo: "📡 Contacto",       icono: "contact", campos: ["correo", "telefono", "direccion"] },
  { titulo: "🏛️ Servicio",      icono: "service", campos: ["badge", "rank", "unit", "years"] },
];


const mockMisiones = [
  { key: "perfil",       icono: "👤", titulo: "Completa tu perfil",        desc: "Rellena todos los campos de tu perfil",       puntos: 50,  xp: 20,  progreso: 80,  completada: false },
  { key: "foto",         icono: "📸", titulo: "Sube tu foto de perfil",    desc: "Personaliza tu cuenta con una foto",          puntos: 30,  xp: 10,  progreso: 100, completada: true },
  { key: "primerTramite",icono: "📁", titulo: "Primer trámite enviado",    desc: "Envía tu primer trámite oficial",             puntos: 75,  xp: 30,  progreso: 100, completada: true },
  { key: "tresTramites", icono: "📂", titulo: "Completa 3 trámites",       desc: "Envía 3 trámites en el portal",               puntos: 100, xp: 50,  progreso: 66,  completada: false },
  { key: "nivel5",       icono: "🎯", titulo: "Alcanza el nivel 5",        desc: "Acumula XP para llegar al nivel 5",           puntos: 120, xp: 80,  progreso: 100, completada: true },
  { key: "denuncia",     icono: "📣", titulo: "Envía una denuncia",        desc: "Presenta tu primera denuncia formal",         puntos: 60,  xp: 25,  progreso: 0,   completada: false },
  { key: "nivel12",      icono: "🚀", titulo: "Alcanza el nivel 12",       desc: "Conviértete en un agente de élite",           puntos: 200, xp: 150, progreso: 40,  completada: false },
];

function calcXpProgress(xpActual) {
  let nivel = 1, acumulado = 0, umbral = 40;
  while (xpActual >= acumulado + umbral) { acumulado += umbral; umbral += 40; nivel++; }
  return { porcentaje: ((xpActual - acumulado) / umbral) * 100, xpNivelActual: xpActual - acumulado, umbral };
}

export default function PerfilPolicia() {
  const [usuario, setUsuario]           = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [language, setLanguage]         = useState(localStorage.getItem("language") || "es");
  const [activeTab, setActiveTab]       = useState("perfil");
  const [saveStatus, setSaveStatus]     = useState(null);
  const [notifLeidas, setNotifLeidas]   = useState({});
  const [casos, setCasos] = useState([]);   
  const [misiones, setMisiones] = useState([]);
  const [Notificaciones, setNotificaciones] = useState([]);
  const user  = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");


useEffect(() => {
  const cargar = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await axios.get(
        "http://localhost:5000/api/policia/getMisiones",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotificaciones(res.data.notificaciones || []);
    } catch (err) {
      console.error("Error notificaciones:", err.response?.data || err.message);
    }
  };
  cargar();
}, []);

const casosResueltos = casos.filter(
  c => c.estado?.toLowerCase() === "resuelto"
).length;

useEffect(() => {
  const cargar = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await axios.get(
        "http://localhost:5000/api/policia/mis-notificaciones",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotificaciones(res.data.notificaciones || []);
    } catch (err) {
      console.error("Error notificaciones:", err.response?.data || err.message);
    }
  };
  cargar();
}, []);

useEffect(() => {
  const cargar = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      await axios.post(
        "http://localhost:5000/api/policia/repartir-casos-global",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const res = await axios.get(
        "http://localhost:5000/api/policia/mis-casos",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCasos(res.data.casos || []);
    } catch (err) {
      console.error("Error casos:", err.response?.data || err.message);
    }
  };

  cargar();
}, []);

  useEffect(() => {
    if (!user?._id || !token) return;
    axios.get(`http://localhost:5000/api/policia/${user._id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setUsuario(res.data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    const fn = () => setLanguage(localStorage.getItem("language") || "es");
    window.addEventListener("storage", fn);
    window.addEventListener("languageChanged", fn);
    return () => { window.removeEventListener("storage", fn); window.removeEventListener("languageChanged", fn); };
  }, []);

  const handleChange = (e) => setUsuario(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setUsuario(prev => ({ ...prev, fotoPerfil: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  // ✅ CAMBIO 2: PUT a /api/policia/:id con Authorization header
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usuario) return;
    setSaveStatus("saving");
    try {
      const fd = new FormData();
      Object.keys(usuario).forEach(k => { if (k !== "fotoPerfil") fd.append(k, usuario[k]); });
      if (selectedFile) fd.append("fotoPerfil", selectedFile);
      const res = await axios.put(
        `http://localhost:5000/api/policia/${usuario._id}`,
        fd,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setUsuario(res.data);
      setSaveStatus("ok");
    } catch {
      setSaveStatus("error");
    }
    setTimeout(() => setSaveStatus(null), 2500);
  };

  if (!usuario) return (
    <div className="perfil-page">
      <NavbarPolicia />
      <div className="perfil-loading"><div className="perfil-loader" /><span>{translations[language].cargar}</span></div>
    </div>
  );

  const fotoUrl = usuario?.fotoPerfil
    ? (usuario.fotoPerfil.startsWith("http") ? usuario.fotoPerfil : `http://localhost:5000${usuario.fotoPerfil}`)
    : "/images/default-profile.png";

  const xpData   = calcXpProgress(usuario.xp || 0);
  const t        = translations[language].campos;
  const noLeidas = Notificaciones.filter(n => !n.leido && !notifLeidas[n._id]).length;

  const tabs = [
    { key: "perfil",         label: "👤 Perfil" },
    { key: "medallas",       label: "🎖️ Medallas" },
    { key: "titulos",        label: "🏅 Títulos" },
    { key: "casos",          label: "📁 Casos" },
    { key: "notificaciones", label: "🔔 Notif.", badge: noLeidas },
    { key: "misiones",       label: "🎯 Misiones" },
  ];

  console.log("fotoPerfil valor:", usuario?.fotoPerfil);
console.log("fotoUrl construida:", fotoUrl);

  return (
    <div className="perfil-page">
      <NavbarPolicia usuario={usuario} />

      <div className="perfil-layout">

        {/* ASIDE */}
        <aside className="perfil-aside">
          <div className="perfil-avatar-wrap">
            <div className="perfil-avatar-ring">
              <img src={fotoUrl} alt="Foto de perfil" className="perfil-avatar-img" />
              <label className="perfil-avatar-overlay">
                <span className="perfil-avatar-cam">📷</span>
                <input type="file" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>
            <span className={`perfil-online-dot ${usuario.horaentrada ? "on" : "off"}`} />
          </div>

          <div className="perfil-identity">
            <h1 className="perfil-name">{usuario.nombre} {usuario.apellido}</h1>
            <div className="perfil-tag-row">
              <span className="perfil-tag rank-tag">🎖️ {usuario.rango}</span>
              <span className="perfil-tag unit-tag">🏢 {usuario.unit}</span>
            </div>
            <div className="perfil-badge-row">
              <span className="perfil-placa">🪪 #{usuario.badge}</span>
              <span className="perfil-years">🗓️ {usuario.years} años</span>
            </div>
          </div>

          <div className="perfil-xp-block">
            <div className="perfil-xp-header">
              <span className="perfil-xp-label">NIVEL</span>
              <span className="perfil-xp-nivel">{usuario.nivel || 1}</span>
              <span className="perfil-xp-label" style={{ marginLeft: "auto" }}>XP</span>
              <span className="perfil-xp-num">{xpData.xpNivelActual} / {xpData.umbral}</span>
            </div>
            <div className="perfil-xp-bar-bg">
              <div className="perfil-xp-bar-fill" style={{ width: `${xpData.porcentaje}%` }} />
              <div className="perfil-xp-bar-glow"  style={{ width: `${xpData.porcentaje}%` }} />
            </div>
          </div>

          <div className="perfil-stats-mini">
            {[
              { label: "Nivel",    value: usuario.nivel  ?? 0, color: "cyan" },
              { label: "Puntos",   value: usuario.puntos ?? 0, color: "gold" },
              { label: "Racha",    value: `🔥 ${usuario.racha ?? 0}`, color: "red" },
              { label: "XP Total", value: usuario.xp ?? 0,    color: "purple" },
            ].map((s, i) => (
              <div key={i} className="perfil-stat-mini">
                <span className={`psm-value ${s.color}`}>{s.value}</span>
                <span className="psm-label">{s.label}</span>
              </div>
            ))}
          </div>
          

          {casosResueltos !== undefined && (
            <div className="perfil-casos-aside">
              <span className="perfil-casos-num">{casosResueltos}</span>
              <span className="perfil-casos-label">Casos resueltos</span>
            </div>
          )}
        </aside>

        {/* MAIN */}
        <main className="perfil-main">
          <div className="perfil-tabs">
            {tabs.map(tab => (
              <button key={tab.key} className={`perfil-tab ${activeTab === tab.key ? "active" : ""}`} onClick={() => setActiveTab(tab.key)}>
                {tab.label}
                {tab.badge > 0 && <span className="tab-badge">{tab.badge}</span>}
              </button>
            ))}
          </div>

          {/* TAB: PERFIL */}
          {activeTab === "perfil" && (
            <form className="perfil-form" onSubmit={handleSubmit}>
              {camposGrupos.map((grupo, gi) => (
                <div key={gi} className="pf-grupo-bloque">
                  <div className="pf-grupo-titulo">{grupo.titulo}</div>
                  <div className="perfil-fields-grid">
                    {grupo.campos.map(field => (
                      <div className="pf-group" key={field}>
                        <label className="pf-label">{t[field] || field}</label>
                        <input
                          className="pf-input"
                          type={field === "correo" ? "email" : field === "fechaNacimiento" ? "date" : "text"}
                          name={field}
                          value={usuario[field] || ""}
                          onChange={handleChange}
                          disabled={field === "correo"}
                          placeholder={t[field] || field}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="pf-save-wrap">
                <button
                  className={`pf-save-btn ${saveStatus || ""}`}
                  type="submit"
                  disabled={saveStatus === "saving"}
                >
                  {saveStatus === "saving" ? "⏳ Guardando..." :
                    saveStatus === "ok"    ? "✅ Guardado correctamente" :
                    saveStatus === "error" ? "❌ Error al guardar" :
                    translations[language].guardarCambios}
                </button>
              </div>
            </form>
          )}

          {/* TAB: MEDALLAS */}
          {activeTab === "medallas" && (
            <div className="perfil-tab-panel">
              <div className="pf-section-title">🎖️ {t.medallas}</div>
              {usuario.medallasFull?.length > 0 ? (
                <div className="perfil-medallas-grid">
                  {usuario.medallasFull.map((m, i) => (
                    <div key={i} className={`perfil-medalla-card ${m.rareza}`}>
                      <div className="pmc-glow" />
                      <img src={m.img} alt={m.descripcion} className="pmc-img" />
                      <span className="pmc-name">{m.descripcion}</span>
                      {m.rareza && <span className="pmc-rareza">{m.rareza}</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="perfil-empty-state">
                  <div className="perfil-empty-locks">{[...Array(6)].map((_, i) => <div key={i} className="perfil-lock">🔒</div>)}</div>
                  <p className="perfil-empty-text">Aún no tienes medallas desbloqueadas</p>
                  <p className="perfil-empty-hint">Completa misiones y sube de nivel para obtenerlas</p>
                </div>
              )}
            </div>
          )}

          {/* TAB: TÍTULOS */}
          {activeTab === "titulos" && (
            <div className="perfil-tab-panel">
              <div className="pf-section-title">🏅 {t.titulos}</div>
              {usuario.titulos?.length > 0 ? (
                <div className="perfil-titulos-grid">
                  {usuario.titulos.map((titulo, idx) => (
                    <div key={idx} className="perfil-titulo-card">
                      <span className="ptc-icon">🏅</span>
                      <span className="ptc-name">{titulo}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="perfil-empty-state">
                  <p className="perfil-empty-text">Sin títulos obtenidos</p>
                  <p className="perfil-empty-hint">Los títulos se desbloquean al alcanzar logros especiales</p>
                </div>
              )}
            </div>
          )}

         {/* TAB: CASOS */}
{activeTab === "casos" && (
  <div className="perfil-tab-panel">
    <div className="pf-section-title">📁 Mis Casos</div>

    {/* resumen tipo misiones */}
    <div className="misiones-summary">
      <span className="mis-sum-text">
        <strong className="mis-sum-num">{casos.length}</strong> / Total casos
      </span>
    </div>

    <div className="casos-list">

      {casos.length === 0 ? (
        <div className="perfil-empty-state">
          <p className="perfil-empty-text">No tienes casos asignados</p>
        </div>
      ) : (

        casos.map((caso) => {
          const esResuelto = caso.estado?.toLowerCase() === "resuelto";

          return (
            <div
              key={caso._id}
              className={`mision-row ${esResuelto ? "completada" : ""}`}
            >
              {/* ICONO */}
              <div className="mision-icono">
                {esResuelto ? "✅" : "📁"}
              </div>

              {/* INFO */}
              <div className="mision-info">
                <span className="mision-titulo">{caso.titulo}</span>
                <span className="mision-desc">
                  {caso.tipo} · {caso.prioridad}
                </span>

                <div className="mision-barra-bg">
                  <div
                    className="mision-barra-fill"
                    style={{
                      width: esResuelto ? "100%" : "40%",
                    }}
                  />
                </div>

                <span className="mision-progreso-txt">
                  {esResuelto ? "Resuelto" : "En proceso"}
                </span>
              </div>

              {/* META */}
              <div className="mision-recompensa">
                <span className="mis-pts">{caso.prioridad}</span>
                <span className="mis-xp">
                  {new Date(caso.createdAt).toLocaleDateString()}
                </span>

                {esResuelto && <span className="mis-check">🏁</span>}
              </div>
            </div>
          );
        })

      )}
    </div>
  </div>
)}

        {/* TAB: NOTIFICACIONES */}
        {activeTab === "notificaciones" && (
          <div className="perfil-tab-panel">
            <div className="pf-section-title-row">
              <div className="pf-section-title" style={{ padding: "0", marginBottom: "0" }}>🔔 Notificaciones</div>
              {noLeidas > 0 && (
                <button className="notif-mark-all" onClick={async () => {
                  const all = {};
                  Notificaciones.forEach(n => { all[n._id] = true; });
                  setNotifLeidas(all);
                  try {
                    await axios.put(
                      "http://localhost:5000/api/policia/notificaciones/leer-todas",
                      {},
                      { headers: { Authorization: `Bearer ${token}` } }
                    );
                  } catch (err) { console.error(err); }
                }}>Marcar todas como leídas</button>
              )}
            </div>
            <div className="notif-list">
              {Notificaciones.length === 0 ? (
                <div className="perfil-empty-state">
                  <p className="perfil-empty-text">No tienes notificaciones</p>
                </div>
              ) : (
                Notificaciones.map((n, i) => {
                  const leida = n.leido || notifLeidas[n._id];
                  const icono = n.tipo === "medalla" ? "🎖️" : n.tipo === "logro" ? "🏅" : "🔔";
                  return (
                    <div key={n._id || i}
                      className={`notif-row tipo-${n.tipo} ${leida ? "leida" : "no-leida"}`}
                      onClick={async () => {
                        setNotifLeidas(prev => ({ ...prev, [n._id]: true }));
                        try {
                          await axios.put(
                            `http://localhost:5000/api/policia/notificaciones/${n._id}/leer`,
                            {},
                            { headers: { Authorization: `Bearer ${token}` } }
                          );
                        } catch (err) { console.error(err); }
                      }}>
                      <div className="notif-icono">{icono}</div>
                      <div className="notif-content">
                        <span className="notif-titulo">{n.titulo}</span>
                        <span className="notif-desc">{n.descripcion}</span>
                      </div>
                      <div className="notif-meta">
                        <span className="notif-tiempo">{new Date(n.fecha).toLocaleDateString()}</span>
                        {!leida && <span className="notif-dot" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

          {/* TAB: MISIONES */}
          {activeTab === "misiones" && (
            <div className="perfil-tab-panel">
              <div className="pf-section-title">🎯 Misiones</div>
              <div className="misiones-summary">
                <span className="mis-sum-text">
                  <strong className="mis-sum-num">
                    {(usuario.misiones || []).filter(m => m.completada).length}
                  </strong>
                  {" "}/ {(usuario.misiones || []).length} completadas
                </span>
                <div className="mis-total-bar-bg">
                  <div className="mis-total-bar-fill"
                    style={{ width: `${((usuario.misiones || []).filter(m => m.completada).length / ((usuario.misiones || []).length || 1)) * 100}%` }} />
                </div>
              </div>
              <div className="misiones-list">
                {(usuario.misiones || []).map((m, i) => (
                  <div key={m.key || i} className={`mision-row ${m.completada ? "completada" : ""}`}>
                    <div className="mision-icono">{m.icono}</div>
                    <div className="mision-info">
                      <span className="mision-titulo">{m.titulo}</span>
                      <span className="mision-desc">{m.desc}</span>
                      <div className="mision-barra-bg">
                        <div className="mision-barra-fill" style={{ width: `${m.progreso}%` }} />
                      </div>
                      <span className="mision-progreso-txt">{m.progreso}%</span>
                    </div>
                    <div className="mision-recompensa">
                      <span className="mis-pts">+{m.puntos} pts</span>
                      <span className="mis-xp">+{m.xp} XP</span>
                      {m.completada && <span className="mis-check">✅</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>
      </div>

      <footer className="perfil-footer">© 2025 Portal Ciudadano | Policía Local</footer>
    </div>
  );
}