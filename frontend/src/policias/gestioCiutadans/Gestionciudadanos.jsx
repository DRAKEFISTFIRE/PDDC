import React, { useState, useEffect } from "react";
import NavbarPolicia from "../../menu-componentePolicia/NavbarPolicia.jsx";
import axios from "axios";
import "./GestionCiudadanos.css";

// ── Utilidades ──
const formatFecha = (f) =>
  f ? new Date(f).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }) : "-";

const calcEdad = (fechaNac) => {
  if (!fechaNac) return "-";
  const diff = Date.now() - new Date(fechaNac).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
};

const buildFotoUrl = (foto) => {
  if (!foto) return "/images/default-profile.png";
  if (foto.startsWith("http")) return foto;
  return `http://localhost:5000${foto}`;
};

// ── Detectar si un string es fecha ISO ──
const esISO = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v);

// ── Formatear cualquier valor de trámite ──
const formatValorTramite = (v) => {
  if (v === null || v === undefined || v === "") return "—";
  if (esISO(v)) return formatFecha(v);
  if (typeof v === "boolean") return v ? "Sí" : "No";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

// ── Labels legibles por clave ──
const TRAMITE_LABELS = {
  // Nacimiento
  nomFill:        "Nombre del hijo",
  cognomsFill:    "Apellidos del hijo",
  dataNaixement:  "Fecha de nacimiento",
  llocNaixement:  "Lugar de nacimiento",
  sexe:           "Sexo",
  nomPare:        "Nombre del padre",
  nomMare:        "Nombre de la madre",
  hospital:       "Hospital",
  observacions:   "Observaciones",
  // DNI
  tipusTramit:    "Tipo de trámite",
  oficina:        "Oficina",
  // Empadronamiento / cambio domicilio
  adreca:         "Dirección",
  adrecaNova:     "Dirección nueva",
  adrecaAntiga:   "Dirección antigua",
  dataAlta:       "Fecha de alta",
  dataCanvi:      "Fecha de cambio",
  motiu:          "Motivo",
  // Penales
  delicte:        "Delito",
  data:           "Fecha",
  sentencia:      "Sentencia",
  // Comunes
  estat:          "Estado",
  creatEl:        "Fecha de creación",
  updatedAt:      "Última actualización",
  userId:         "Usuario",
  _id:            "ID",
};

// ── Iconos por clave ──
const TRAMITE_ICONS = {
  nomFill: "👶", cognomsFill: "👶", dataNaixement: "📅",
  llocNaixement: "🏥", sexe: "⚧", nomPare: "👨", nomMare: "👩",
  hospital: "🏥", observacions: "📝", tipusTramit: "📋",
  oficina: "🏛️", adreca: "📍", adrecaNova: "📍", adrecaAntiga: "📍",
  dataAlta: "📅", dataCanvi: "📅", motiu: "💬", delicte: "⚠️",
  data: "📅", sentencia: "⚖️", estat: "✅", creatEl: "📅",
};

// ── Tipos de trámite con icono y label ──
const TRAMITE_TIPOS = {
  naixement:       { label: "Nacimiento",            icon: "👶" },
  dni:             { label: "DNI",                   icon: "🪪" },
  empadronament:   { label: "Empadronamiento",        icon: "🏠" },
  canviDomicili:   { label: "Cambio de domicilio",    icon: "🚚" },
  certificatPenals:{ label: "Certificado de penales", icon: "⚖️" },
  denunciesEnviades:{ label: "Denuncia enviada",      icon: "📋" },
};

// ── Claves a ocultar ──
const CLAVES_OCULTAR = ["__v", "_id", "userId", "__t"];

// ── Claves de estado con colores ──
const colorEstat = (val) => {
  const v = String(val).toLowerCase();
  if (["aprovat", "aprobado", "completat", "completado"].includes(v)) return "estat-aprovat";
  if (["pendent", "pendiente"].includes(v)) return "estat-pendent";
  if (["rebutjat", "rechazado", "denegat"].includes(v)) return "estat-rebutjat";
  return "estat-default";
};

const TABS_DETALLE = [
  { key: "info",         label: "👤 Info" },
  { key: "denuncias",    label: "📋 Denuncias" },
  { key: "antecedentes", label: "⚠️ Antecedentes" },
  { key: "tramites",     label: "📁 Trámites" },
  { key: "actividad",    label: "🎯 Actividad" },
];

const CAMPOS_EDIT = [
  { key: "nombre",          label: "Nombre",          type: "text" },
  { key: "apellido",        label: "Apellidos",        type: "text" },
  { key: "dni",             label: "DNI",              type: "text" },
  { key: "telefono",        label: "Teléfono",         type: "text" },
  { key: "direccion",       label: "Dirección",        type: "text" },
  { key: "fechaNacimiento", label: "Fecha nacimiento", type: "date" },
  { key: "correo",          label: "Correo",           type: "email", disabled: true },
];

const TIPOS_DENUNCIA   = ["Robo", "Agresión", "Fraude", "Vandalismo", "Acoso", "Tráfico", "Otro"];
const ESTADOS_DENUNCIA = ["Pendiente", "En investigación", "Resuelta", "Archivada"];
const DENUNCIA_VACIA   = { titulo: "", tipo: "Robo", descripcion: "", estado: "Pendiente" };

export default function GestionCiudadanos() {
  const [ciudadanos, setCiudadanos]           = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [ciudadanoSel, setCiudadanoSel]       = useState(null);
  const [tabDetalle, setTabDetalle]           = useState("info");
  const [modoEdicion, setModoEdicion]         = useState(false);
  const [formData, setFormData]               = useState({});
  const [guardando, setGuardando]             = useState(false);
  const [saveStatus, setSaveStatus]           = useState(null);
  const [confirmEliminar, setConfirmEliminar] = useState(null);

  const [nuevoAntecedente, setNuevoAntecedente] = useState("");
  const [añadiendoAntec, setAñadiendoAntec]     = useState(false);

  const [modalDenuncia, setModalDenuncia]       = useState(false);
  const [formDenuncia, setFormDenuncia]         = useState(DENUNCIA_VACIA);
  const [creandoDenuncia, setCreandoDenuncia]   = useState(false);

  const [busqueda, setBusqueda]                 = useState("");
  const [filtroRiesgo, setFiltroRiesgo]         = useState("Todos");
  const [vistaGrid, setVistaGrid]               = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => { cargarCiudadanos(); }, []);

  useEffect(() => {
    if (!ciudadanoSel) return;
    if (tabDetalle === "denuncias")    marcarLeidos("denuncias");
    if (tabDetalle === "antecedentes") marcarLeidos("antecedentes");
  }, [tabDetalle, ciudadanoSel]);

  const cargarCiudadanos = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/policia/ciudadanos",
        { headers: { Authorization: `Bearer ${token}` } });
      setCiudadanos(res.data.ciudadanos || res.data || []);
    } catch { setCiudadanos([]); }
    finally { setLoading(false); }
  };

  const abrirCiudadano = (c) => {
    setCiudadanoSel(c);
    setFormData({ ...c });
    setModoEdicion(false);
    setTabDetalle("info");
    setSaveStatus(null);
  };

  const cerrarDetalle = () => {
    setCiudadanoSel(null);
    setModoEdicion(false);
    setFormData({});
  };

  const sync = (upd) => {
    setCiudadanos(prev => prev.map(c => c._id === upd._id ? upd : c));
    setCiudadanoSel(upd);
    setFormData({ ...upd });
  };

  const guardarCambios = async () => {
    setGuardando(true);
    try {
      const payload = { ...formData };
      delete payload.password;
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/${ciudadanoSel._id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sync(res.data.ciudadano || res.data);
      alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
      setModoEdicion(false);
      setSaveStatus("ok");
      setTimeout(() => setSaveStatus(null), 2500);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus(null), 2500);
    } finally { setGuardando(false); }
  };

  const eliminarCiudadano = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/policia/ciudadanos/${id}`,
        { headers: { Authorization: `Bearer ${token}` } });
        alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
      setCiudadanos(prev => prev.filter(c => c._id !== id));
      if (ciudadanoSel?._id === id) cerrarDetalle();
    } catch (err) { console.error(err); }
    finally { setConfirmEliminar(null); }
  };

  const marcarLeidos = async (tipo) => {
    if (!ciudadanoSel) return;
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/${ciudadanoSel._id}/marcar-leidos`,
        { tipo },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sync(res.data.ciudadano || res.data);
    } catch (err) { console.error("marcarLeidos:", err); }
  };

  const añadirAntecedente = async () => {
    if (!nuevoAntecedente.trim()) return;
    setAñadiendoAntec(true);
    const payload = {
      ...formData,
      antecedentesPenales: [
        ...(formData.antecedentesPenales || []),
        { descripcion: nuevoAntecedente.trim(), fecha: new Date().toISOString(), leido: false },
      ],
    };
    delete payload.password;
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/${ciudadanoSel._id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sync(res.data.ciudadano || res.data);
      setNuevoAntecedente("");
    } catch (err) { console.error(err); }
    finally { setAñadiendoAntec(false); }
  };

  const eliminarAntecedente = async (idx) => {
    const payload = {
      ...formData,
      antecedentesPenales: (formData.antecedentesPenales || []).filter((_, i) => i !== idx),
    };
    delete payload.password;
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/${ciudadanoSel._id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sync(res.data.ciudadano || res.data);
    } catch (err) { console.error(err); }
  };

  const crearDenuncia = async () => {
    if (!formDenuncia.titulo.trim()) return;
    setCreandoDenuncia(true);
    const payload = {
      ...formData,
      denuncias: [
        ...(formData.denuncias || []),
        { ...formDenuncia, fecha: new Date().toISOString(), leido: false },
      ],
    };
    delete payload.password;
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/${ciudadanoSel._id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sync(res.data.ciudadano || res.data);
      alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
      setModalDenuncia(false);
      setFormDenuncia(DENUNCIA_VACIA);
    } catch (err) { console.error(err); }
    finally { setCreandoDenuncia(false); }
  };

  const eliminarDenuncia = async (idx) => {
    const payload = {
      ...formData,
      denuncias: (formData.denuncias || []).filter((_, i) => i !== idx),
    };
    delete payload.password;
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/${ciudadanoSel._id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
  
      );
      sync(res.data.ciudadano || res.data);
      alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
    } catch (err) { console.error(err); }
  };

  const nivelRiesgo = (c) => {
    const n = c.antecedentesPenales?.length ?? 0;
    if (n === 0) return { label: "Sin riesgo", color: "green" };
    if (n === 1) return { label: "Bajo",       color: "cyan"  };
    if (n === 2) return { label: "Medio",      color: "gold"  };
    return               { label: "Alto",       color: "red"   };
  };

  const ciudadanosFiltrados = ciudadanos.filter(c => {
    if (busqueda) {
      const q = busqueda.toLowerCase();
      if (
        !c.nombre?.toLowerCase().includes(q) &&
        !c.apellido?.toLowerCase().includes(q) &&
        !c.dni?.toLowerCase().includes(q) &&
        !c.correo?.toLowerCase().includes(q)
      ) return false;
    }
    if (filtroRiesgo !== "Todos" && nivelRiesgo(c).label !== filtroRiesgo) return false;
    return true;
  });

  const stats = {
    total:        ciudadanos.length,
    conDenuncias: ciudadanos.filter(c => (c.denuncias?.length ?? 0) > 0).length,
    conAnteced:   ciudadanos.filter(c => (c.antecedentesPenales?.length ?? 0) > 0).length,
    altoRiesgo:   ciudadanos.filter(c => (c.antecedentesPenales?.length ?? 0) >= 3).length,
  };

  // ── Extrae los trámites del objeto FormularisTramit ──
  // Cada clave del objeto es el tipo (naixement, dni, etc.)
  // y su valor puede ser un objeto con los datos del trámite
  const tramitesEntries = (t) => {
    if (!t || typeof t !== "object") return [];
    return Object.entries(t).filter(([k, v]) =>
      !CLAVES_OCULTAR.includes(k) &&
      v && typeof v === "object" &&
      Object.keys(v).length > 0
    );
  };

  // ── Renderiza un objeto de trámite como campos legibles ──
  const renderCamposTramite = (datos) => {
    if (!datos || typeof datos !== "object") return null;

    // Separar el campo "estat" para mostrarlo destacado aparte
    const estat = datos.estat;
    const camposResto = Object.entries(datos).filter(([k]) =>
      !CLAVES_OCULTAR.includes(k) && k !== "estat"
    );

    return (
      <div className="tramite-ficha">
        {/* Badge de estado destacado */}
        {estat && (
          <div className="tramite-estat-wrap">
            <span className={`tramite-estat-badge ${colorEstat(estat)}`}>
              {String(estat).charAt(0).toUpperCase() + String(estat).slice(1)}
            </span>
          </div>
        )}

        {/* Grid de campos */}
        <div className="tramite-campos-grid">
          {camposResto.map(([k, v]) => {
            const label = TRAMITE_LABELS[k] || k;
            const icon  = TRAMITE_ICONS[k] || "📄";
            const valor = formatValorTramite(v);
            return (
              <div key={k} className="tramite-campo-card">
                <span className="tramite-campo-icon">{icon}</span>
                <div className="tramite-campo-info">
                  <span className="tramite-campo-label">{label}</span>
                  <span className="tramite-campo-valor">{valor}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="gciu-page">
      <NavbarPolicia />

      <div className="gciu-layout">

        {/* ══ LISTA ══ */}
        <div className="gciu-col-lista">
          <div className="gciu-stats-bar">
            {[
              { label: "Total",         val: stats.total,        color: "cyan"   },
              { label: "Con denuncias", val: stats.conDenuncias, color: "gold"   },
              { label: "Antecedentes",  val: stats.conAnteced,   color: "purple" },
              { label: "Alto riesgo",   val: stats.altoRiesgo,   color: "red"    },
            ].map(s => (
              <div key={s.label} className="gciu-stat">
                <span className={`gciu-stat-num ${s.color}`}>{s.val}</span>
                <span className="gciu-stat-label">{s.label}</span>
              </div>
            ))}
          </div>

          <div className="gciu-lista-header">
            <div className="gciu-search-wrap">
              <span className="gciu-search-icon">🔍</span>
              <input
                className="gciu-search"
                placeholder="Buscar por nombre, DNI, correo..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
              {busqueda && <button className="gciu-search-clear" onClick={() => setBusqueda("")}>×</button>}
            </div>
          </div>

          <div className="gciu-filtros">
            <div className="gciu-filtro-grupo">
              <label className="gciu-filtro-label">Nivel de riesgo</label>
              <select className="gciu-filtro-select" value={filtroRiesgo} onChange={e => setFiltroRiesgo(e.target.value)}>
                {["Todos", "Sin riesgo", "Bajo", "Medio", "Alto"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="gciu-vista-toggle">
              <button className={`gciu-vista-btn ${!vistaGrid ? "activo" : ""}`} onClick={() => setVistaGrid(false)}>☰</button>
              <button className={`gciu-vista-btn ${vistaGrid ? "activo" : ""}`}  onClick={() => setVistaGrid(true)}>⊞</button>
            </div>
          </div>

          {loading ? (
            <div className="gciu-loading"><div className="gciu-loader" /><span>Cargando ciudadanos...</span></div>
          ) : ciudadanosFiltrados.length === 0 ? (
            <div className="gciu-empty">
              <span className="gciu-empty-icon">👥</span>
              <p>{ciudadanos.length === 0 ? "No hay ciudadanos registrados" : "Sin resultados"}</p>
              {ciudadanos.length > 0 && (
                <button className="gciu-btn-reset" onClick={() => { setBusqueda(""); setFiltroRiesgo("Todos"); }}>Limpiar filtros</button>
              )}
            </div>
          ) : (
            <div className={`gciu-lista ${vistaGrid ? "grid" : "list"}`}>
              {ciudadanosFiltrados.map(c => {
                const activo = ciudadanoSel?._id === c._id;
                const riesgo = nivelRiesgo(c);
                return (
                  <div key={c._id} className={`gciu-card ${activo ? "activo" : ""}`} onClick={() => abrirCiudadano(c)}>
                    <div className={`gciu-riesgo-bar riesgo-bar-${riesgo.color}`} />
                    <div className="gciu-card-avatar">
                      <img src={buildFotoUrl(c.fotoPerfil)} alt={c.nombre} />
                      <span className={`gciu-riesgo-dot dot-${riesgo.color}`} />
                    </div>
                    <div className="gciu-card-body">
                      <div className="gciu-card-top">
                        <div className="gciu-card-nombre">
                          <span className="gciu-nombre">{c.nombre} {c.apellido}</span>
                          <span className="gciu-dni">🪪 {c.dni || "Sin DNI"}</span>
                        </div>
                        <div className="gciu-card-badges">
                          <span className={`gciu-badge riesgo-badge-${riesgo.color}`}>{riesgo.label}</span>
                          {(c.antecedentesPenales?.length ?? 0) > 0 && (
                            <span className="gciu-badge badge-antec">⚠️ {c.antecedentesPenales.length}</span>
                          )}
                        </div>
                      </div>
                      <div className="gciu-card-meta">
                        <span className="gciu-meta-item">📧 {c.correo || "-"}</span>
                        <span className="gciu-meta-item">📅 {calcEdad(c.fechaNacimiento)} años</span>
                      </div>
                      <div className="gciu-card-footer">
                        <span className="gciu-mini-stat">📋 {c.denuncias?.length ?? 0} denuncias</span>
                        <span className="gciu-mini-stat">⭐ Nv.{c.nivel ?? 0}</span>
                        <span className="gciu-mini-stat">🏆 {c.puntos ?? 0} pts</span>
                      </div>
                    </div>
                    <button className="gciu-card-delete" onClick={e => { e.stopPropagation(); setConfirmEliminar(c._id); }}>🗑️</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ══ DETALLE ══ */}
        <div className={`gciu-col-detalle ${ciudadanoSel ? "visible" : ""}`}>
          {!ciudadanoSel ? (
            <div className="gciu-detalle-placeholder">
              <div className="gciu-placeholder-icon">👤</div>
              <p className="gciu-placeholder-text">Selecciona un ciudadano</p>
              <p className="gciu-placeholder-hint">Haz clic en cualquier registro de la lista</p>
            </div>
          ) : (
            <>
              <div className="gciu-detalle-header">
                <div className="gciu-detalle-hero">
                  <div className="gciu-detalle-avatar-wrap">
                    <img src={buildFotoUrl(ciudadanoSel.fotoPerfil)} alt={ciudadanoSel.nombre} className="gciu-detalle-avatar" />
                    <span className={`gciu-riesgo-dot-lg dot-${nivelRiesgo(ciudadanoSel).color}`} />
                  </div>
                  <div className="gciu-detalle-hero-info">
                    <div className="gciu-detalle-badges">
                      <span className={`gciu-badge riesgo-badge-${nivelRiesgo(ciudadanoSel).color}`}>{nivelRiesgo(ciudadanoSel).label}</span>
                      {(ciudadanoSel.antecedentesPenales?.length ?? 0) > 0 && (
                        <span className="gciu-badge badge-antec">⚠️ {ciudadanoSel.antecedentesPenales.length} antecedente{ciudadanoSel.antecedentesPenales.length > 1 ? "s" : ""}</span>
                      )}
                    </div>
                    <h2 className="gciu-detalle-nombre">{ciudadanoSel.nombre} {ciudadanoSel.apellido}</h2>
                    <div className="gciu-detalle-subinfo">
                      <span>🪪 {ciudadanoSel.dni || "Sin DNI"}</span>
                      <span>📅 {calcEdad(ciudadanoSel.fechaNacimiento)} años</span>
                      <span>📧 {ciudadanoSel.correo}</span>
                    </div>
                  </div>
                  <div className="gciu-detalle-acciones">
                    {!modoEdicion ? (
                      <button className="gciu-btn-editar" onClick={() => setModoEdicion(true)}>✏️ Editar</button>
                    ) : (
                      <>
                        <button
                          className={`gciu-btn-guardar ${saveStatus === "ok" ? "ok" : ""} ${saveStatus === "error" ? "err" : ""} ${guardando ? "saving" : ""}`}
                          onClick={guardarCambios} disabled={guardando}
                        >
                          {guardando ? "⏳ Guardando..." : saveStatus === "ok" ? "✅ Guardado" : saveStatus === "error" ? "❌ Error" : "💾 Guardar"}
                        </button>
                        <button className="gciu-btn-cancelar" onClick={() => { setModoEdicion(false); setFormData({ ...ciudadanoSel }); }}>✕</button>
                      </>
                    )}
                    <button className="gciu-btn-cerrar" onClick={cerrarDetalle}>×</button>
                  </div>
                </div>

                <div className="gciu-hero-stats">
                  {[
                    { label: "Nivel",        val: ciudadanoSel.nivel ?? 0,                        color: "cyan"   },
                    { label: "Puntos",       val: ciudadanoSel.puntos ?? 0,                       color: "gold"   },
                    { label: "XP",           val: ciudadanoSel.xp ?? 0,                          color: "purple" },
                    { label: "Denuncias",    val: ciudadanoSel.denuncias?.length ?? 0,           color: "red"    },
                    { label: "Antecedentes", val: ciudadanoSel.antecedentesPenales?.length ?? 0, color: ciudadanoSel.antecedentesPenales?.length > 0 ? "red" : "green" },
                    { label: "Misiones",     val: ciudadanoSel.misiones?.length ?? 0,            color: "cyan"   },
                  ].map(s => (
                    <div key={s.label} className="gciu-hero-stat">
                      <span className={`gciu-hero-stat-num ${s.color}`}>{s.val}</span>
                      <span className="gciu-hero-stat-label">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="gciu-detalle-tabs">
                {TABS_DETALLE.map(tab => (
                  <button
                    key={tab.key}
                    className={`gciu-detalle-tab ${tabDetalle === tab.key ? "active" : ""}`}
                    onClick={() => setTabDetalle(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="gciu-detalle-content">

                {/* ── INFO ── */}
                {tabDetalle === "info" && (
                  modoEdicion ? (
                    <div className="gciu-edit-form">
                      <div className="gciu-fields-grid">
                        {CAMPOS_EDIT.map(campo => (
                          <div key={campo.key} className={`gciu-field-grupo ${campo.key === "direccion" ? "full-width" : ""}`}>
                            <label className="gciu-field-label">{campo.label}</label>
                            <input
                              className="gciu-field-input"
                              type={campo.type}
                              value={
                                campo.key === "fechaNacimiento"
                                  ? (formData[campo.key] ? new Date(formData[campo.key]).toISOString().split("T")[0] : "")
                                  : (formData[campo.key] || "")
                              }
                              onChange={e => setFormData(p => ({ ...p, [campo.key]: e.target.value }))}
                              disabled={campo.disabled}
                              placeholder={campo.label}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="gciu-info-view">
                      <div className="gciu-info-seccion">
                        <div className="gciu-info-seccion-titulo">📋 Datos personales</div>
                        <div className="gciu-info-grid">
                          {[
                            { label: "Nombre completo",  val: `${ciudadanoSel.nombre} ${ciudadanoSel.apellido}` },
                            { label: "DNI",              val: ciudadanoSel.dni || "-" },
                            { label: "Correo",           val: ciudadanoSel.correo || "-" },
                            { label: "Teléfono",         val: ciudadanoSel.telefono || "-" },
                            { label: "Dirección",        val: ciudadanoSel.direccion || "-" },
                            { label: "Fecha nacimiento", val: formatFecha(ciudadanoSel.fechaNacimiento) },
                            { label: "Edad",             val: `${calcEdad(ciudadanoSel.fechaNacimiento)} años` },
                            { label: "Registrado",       val: formatFecha(ciudadanoSel.createdAt) },
                          ].map(({ label, val }) => (
                            <div key={label} className="gciu-info-item">
                              <span className="gciu-info-label">{label}</span>
                              <span className="gciu-info-val">{val}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                )}

                {/* ── DENUNCIAS ── */}
                {tabDetalle === "denuncias" && (
                  <div className="gciu-tab-array">
                    <div className="gciu-array-header">
                      <span className="gciu-array-count">
                        {ciudadanoSel.denuncias?.length ?? 0} denuncia{(ciudadanoSel.denuncias?.length ?? 0) !== 1 ? "s" : ""} registrada{(ciudadanoSel.denuncias?.length ?? 0) !== 1 ? "s" : ""}
                      </span>
                      <button className="gciu-btn-add-primary" onClick={() => setModalDenuncia(true)}>
                        + Nueva denuncia
                      </button>
                    </div>

                    {(!ciudadanoSel.denuncias || ciudadanoSel.denuncias.length === 0) ? (
                      <div className="gciu-array-empty">
                        <span>✅</span>
                        <p>Sin denuncias registradas</p>
                        <button className="gciu-btn-add-empty" onClick={() => setModalDenuncia(true)}>+ Añadir primera denuncia</button>
                      </div>
                    ) : (
                      <div className="gciu-denuncias-list">
                        {ciudadanoSel.denuncias.map((d, i) => (
                          <div key={i} className="gciu-denuncia-card">
                            <div className="gciu-denuncia-header">
                              <div className="gciu-denuncia-title-row">
                                <span className="gciu-denuncia-titulo">
                                  {typeof d === "object" ? (d.titulo || d.tipo || `Denuncia #${i + 1}`) : d}
                                </span>
                                {d.tipo && <span className="gciu-badge badge-tipo-small">{d.tipo}</span>}
                              </div>
                              <div className="gciu-denuncia-actions">
                                <span className={`gciu-denuncia-estado ${d.estado?.toLowerCase().replace(" ", "-") || "pendiente"}`}>
                                  {d.estado || "Pendiente"}
                                </span>
                                <button className="gciu-item-del" onClick={() => eliminarDenuncia(i)} title="Eliminar">×</button>
                              </div>
                            </div>
                            {d.descripcion && <p className="gciu-denuncia-desc">{d.descripcion}</p>}
                            {d.fecha && <span className="gciu-denuncia-fecha">📅 {formatFecha(d.fecha)}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── ANTECEDENTES ── */}
                {tabDetalle === "antecedentes" && (
                  <div className="gciu-tab-array">
                    <div className="gciu-array-header">
                      <span className="gciu-array-count">
                        {formData.antecedentesPenales?.length ?? 0} antecedente{(formData.antecedentesPenales?.length ?? 0) !== 1 ? "s" : ""} registrado{(formData.antecedentesPenales?.length ?? 0) !== 1 ? "s" : ""}
                      </span>
                      <span className={`gciu-badge riesgo-badge-${nivelRiesgo(ciudadanoSel).color}`}>{nivelRiesgo(ciudadanoSel).label}</span>
                    </div>

                    {(formData.antecedentesPenales || []).length === 0 ? (
                      <div className="gciu-array-empty">
                        <span>✅</span>
                        <p>Sin antecedentes penales</p>
                      </div>
                    ) : (
                      <div className="gciu-antec-list">
                        {(formData.antecedentesPenales || []).map((a, i) => (
                          <div key={i} className="gciu-antec-item">
                            <div className="gciu-antec-num">#{i + 1}</div>
                            <div className="gciu-antec-body">
                              <span className="gciu-antec-texto">
                                {typeof a === "object" ? (a.descripcion || a.tipo || JSON.stringify(a)) : a}
                              </span>
                              {a.fecha && <span className="gciu-antec-fecha">📅 {formatFecha(a.fecha)}</span>}
                            </div>
                            <button className="gciu-antec-del" onClick={() => eliminarAntecedente(i)}>×</button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="gciu-array-add">
                      <input
                        className="gciu-field-input"
                        placeholder="Descripción del antecedente penal..."
                        value={nuevoAntecedente}
                        onChange={e => setNuevoAntecedente(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && añadirAntecedente()}
                      />
                      <button
                        className={`gciu-btn-add ${añadiendoAntec ? "loading" : ""}`}
                        onClick={añadirAntecedente}
                        disabled={añadiendoAntec}
                      >
                        {añadiendoAntec ? "⏳" : "+ Añadir"}
                      </button>
                    </div>
                  </div>
                )}

                {/* ── TRÁMITES ── */}
                {tabDetalle === "tramites" && (
                  <div className="gciu-tab-tramites">
                    {tramitesEntries(ciudadanoSel.FormularisTramit).length === 0 ? (
                      <div className="gciu-array-empty">
                        <span>📁</span>
                        <p>Sin trámites registrados</p>
                      </div>
                    ) : (
                      tramitesEntries(ciudadanoSel.FormularisTramit).map(([tipoClave, lista]) => {
                      const meta = TRAMITE_TIPOS[tipoClave] || { label: tipoClave, icon: "📄" };

                      return lista.map((datos, i) => (
                        <div key={tipoClave + i} className="tramite-card">
                          
                          <div className="tramite-card-header">
                            <div className="tramite-card-title">
                              <span className="tramite-tipo-icon">{meta.icon}</span>
                              <span className="tramite-tipo-label">{meta.label}</span>
                            </div>
                            {datos.creatEl && (
                              <span className="tramite-fecha-header">
                                📅 {formatFecha(datos.creatEl)}
                              </span>
                            )}
                          </div>

                          {renderCamposTramite(datos)}
                        </div>
                      ));
                    })
                    )}
                  </div>
                )}

                {/* ── ACTIVIDAD ── */}
                {tabDetalle === "actividad" && (
                  <div className="gciu-tab-actividad">
                    <div className="gciu-xp-block">
                      <div className="gciu-xp-header">
                        <span className="gciu-xp-label">NIVEL</span>
                        <span className="gciu-xp-nivel">{ciudadanoSel.nivel ?? 0}</span>
                        <span className="gciu-xp-label" style={{ marginLeft: "auto" }}>XP TOTAL</span>
                        <span className="gciu-xp-val">{(ciudadanoSel.xp ?? 0).toLocaleString()}</span>
                      </div>
                      <div className="gciu-xp-bar-bg">
                        <div className="gciu-xp-bar-fill" style={{ width: `${Math.min(((ciudadanoSel.xp ?? 0) % 1000) / 10, 100)}%` }} />
                      </div>
                    </div>

                    <div className="gciu-act-grid">
                      {[
                        { label: "Puntos totales", val: (ciudadanoSel.puntos ?? 0).toLocaleString(), color: "gold",   icon: "🏆" },
                        { label: "XP acumulado",   val: (ciudadanoSel.xp    ?? 0).toLocaleString(), color: "purple", icon: "⚡" },
                        { label: "Nivel actual",   val: ciudadanoSel.nivel  ?? 0,                   color: "cyan",   icon: "🎯" },
                        { label: "Misiones",       val: ciudadanoSel.misiones?.length ?? 0,         color: "green",  icon: "📋" },
                      ].map(s => (
                        <div key={s.label} className="gciu-act-stat">
                          <span className="gciu-act-icon">{s.icon}</span>
                          <span className={`gciu-act-val ${s.color}`}>{s.val}</span>
                          <span className="gciu-act-label">{s.label}</span>
                        </div>
                      ))}
                    </div>

                    {ciudadanoSel.misiones?.length > 0 && (
                      <div className="gciu-misiones-block">
                        <div className="gciu-misiones-titulo">Misiones</div>
                        <div className="gciu-misiones-list">
                          {ciudadanoSel.misiones.map((m, i) => (
                            <div key={i} className={`gciu-mision-item ${m.completada ? "completada" : ""}`}>
                              <span className="gciu-mision-icono">{m.icono || "🎯"}</span>
                              <div className="gciu-mision-info">
                                <span className="gciu-mision-titulo">{m.titulo || m.key || `Misión ${i + 1}`}</span>
                                <div className="gciu-mision-barra-bg">
                                  <div className="gciu-mision-barra-fill" style={{ width: `${m.progreso ?? (m.completada ? 100 : 0)}%` }} />
                                </div>
                              </div>
                              <span className={`gciu-mision-estado ${m.completada ? "ok" : "pendiente"}`}>
                                {m.completada ? "✅" : `${m.progreso ?? 0}%`}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="gciu-fechas-block">
                      <div className="gciu-fechas-item">
                        <span className="gciu-fechas-label">Registrado</span>
                        <span className="gciu-fechas-val">{formatFecha(ciudadanoSel.createdAt)}</span>
                      </div>
                      <div className="gciu-fechas-item">
                        <span className="gciu-fechas-label">Última actualización</span>
                        <span className="gciu-fechas-val">{formatFecha(ciudadanoSel.updatedAt)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ══ MODAL NUEVA DENUNCIA ══ */}
      {modalDenuncia && (
        <div className="gciu-modal-overlay" onClick={() => setModalDenuncia(false)}>
          <div className="gciu-modal" onClick={e => e.stopPropagation()}>
            <div className="gciu-modal-header">
              <h3 className="gciu-modal-titulo">📋 Nueva denuncia</h3>
              <button className="gciu-modal-close" onClick={() => setModalDenuncia(false)}>×</button>
            </div>
            <div className="gciu-modal-body">
              <div className="gciu-field-grupo">
                <label className="gciu-field-label">Título *</label>
                <input className="gciu-field-input" placeholder="Título de la denuncia" value={formDenuncia.titulo} onChange={e => setFormDenuncia(p => ({ ...p, titulo: e.target.value }))} />
              </div>
              <div className="gciu-fields-row-2">
                <div className="gciu-field-grupo">
                  <label className="gciu-field-label">Tipo</label>
                  <select className="gciu-field-select" value={formDenuncia.tipo} onChange={e => setFormDenuncia(p => ({ ...p, tipo: e.target.value }))}>
                    {TIPOS_DENUNCIA.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="gciu-field-grupo">
                  <label className="gciu-field-label">Estado</label>
                  <select className="gciu-field-select" value={formDenuncia.estado} onChange={e => setFormDenuncia(p => ({ ...p, estado: e.target.value }))}>
                    {ESTADOS_DENUNCIA.map(e => <option key={e}>{e}</option>)}
                  </select>
                </div>
              </div>
              <div className="gciu-field-grupo">
                <label className="gciu-field-label">Descripción</label>
                <textarea className="gciu-field-textarea" rows={3} placeholder="Describe los hechos denunciados..." value={formDenuncia.descripcion} onChange={e => setFormDenuncia(p => ({ ...p, descripcion: e.target.value }))} />
              </div>
            </div>
            <div className="gciu-modal-footer">
              <button className="gciu-btn-cancelar" onClick={() => { setModalDenuncia(false); setFormDenuncia(DENUNCIA_VACIA); }}>Cancelar</button>
              <button
                className={`gciu-btn-crear ${creandoDenuncia ? "saving" : ""} ${!formDenuncia.titulo.trim() ? "disabled" : ""}`}
                onClick={crearDenuncia}
                disabled={creandoDenuncia || !formDenuncia.titulo.trim()}
              >
                {creandoDenuncia ? "⏳ Guardando..." : "✓ Añadir denuncia"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ MODAL CONFIRMAR ELIMINAR ══ */}
      {confirmEliminar && (
        <div className="gciu-modal-overlay" onClick={() => setConfirmEliminar(null)}>
          <div className="gciu-modal gciu-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="gciu-modal-header">
              <h3 className="gciu-modal-titulo">🗑️ Eliminar ciudadano</h3>
              <button className="gciu-modal-close" onClick={() => setConfirmEliminar(null)}>×</button>
            </div>
            <div className="gciu-modal-body">
              <p className="gciu-confirm-texto">¿Estás seguro? Esta acción no se puede deshacer.</p>
            </div>
            <div className="gciu-modal-footer">
              <button className="gciu-btn-cancelar" onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button className="gciu-btn-eliminar" onClick={() => eliminarCiudadano(confirmEliminar)}>🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}