import React, { useState, useEffect } from "react";
import NavbarPolicia from "../../menu-componentePolicia/NavbarPolicia.jsx";
import axios from "axios";
import "./Gestiontramites.css";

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

// ── Iconos por clave ──
const TRAMITE_ICONS = {
  nomFill: "👶", cognomsFill: "👶", dataNaixement: "📅",
  llocNaixement: "🏥", sexe: "⚧", nomPare: "👨", nomMare: "👩",
  hospital: "🏥", observacions: "📝", tipusTramit: "📋",
  oficina: "🏛️", adreca: "📍", adrecaNova: "📍", adrecaAntiga: "📍",
  dataAlta: "📅", dataCanvi: "📅", motiu: "💬", delicte: "⚠️",
  data: "📅", sentencia: "⚖️", estat: "✅", creatEl: "📅",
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

const TABS_TRAMITES = [
  { key: "naixement",        label: "👶 Nacimiento" },
  { key: "dni",              label: "🪪 DNI" },
  { key: "empadronament",    label: "🏠 Empadronamiento" },
  { key: "canviDomicili",    label: "🚚 Cambio domicilio" },
  { key: "certificatPenals", label: "⚖️ Penales" },
  { key: "denunciesEnviades",label: "📋 Denuncias" },
];

export const CAMPOS_TRAMITES = {

  // 👶 NACIMIENTO
  naixement: [
    { key: "nomFill",        label: "Nombre del hijo",        type: "text" },
    { key: "cognomsFill",    label: "Apellidos del hijo",     type: "text" },
    { key: "dataNaixement",  label: "Fecha nacimiento",       type: "date" },
    { key: "llocNaixement",  label: "Lugar nacimiento",       type: "text" },
    { key: "sexe",           label: "Sexo",                   type: "select", options: ["Home", "Dona", "Altres"] },
    { key: "nomPare",        label: "Nombre del padre",       type: "text" },
    { key: "nomMare",        label: "Nombre de la madre",     type: "text" },
    { key: "hospital",       label: "Hospital",               type: "text" },
    { key: "observacions",   label: "Observaciones",          type: "textarea" },
    { key: "estat",          label: "Estado",                 type: "select", options: ["pendent", "aprovat", "rebutjat"] },
  ],

  // 🪪 DNI
  dni: [
    { key: "tipusTramit", label: "Tipo de trámite", type: "select", options: ["Nova expedició", "Renovació", "Pèrdua", "Robatori"] },
    { key: "motiu",       label: "Motivo",          type: "text" },
    { key: "citaPrevia",  label: "Cita previa",     type: "checkbox" },
    { key: "oficina",     label: "Oficina",         type: "text" },
    { key: "dataCita",    label: "Fecha cita",      type: "date" },
    { key: "estat",       label: "Estado",          type: "select", options: ["pendent", "en procés", "finalitzat", "rebutjat"] },
  ],

  // 🏠 EMPADRONAMIENTO
  empadronament: [
    { key: "adreca",                 label: "Dirección",              type: "text" },
    { key: "municipi",               label: "Municipio",              type: "text" },
    { key: "codiPostal",             label: "Código postal",          type: "text" },
    { key: "tipusHabitatge",         label: "Tipo vivienda",          type: "select", options: ["Lloguer", "Propietat", "Cessió"] },
    { key: "dataAlta",               label: "Fecha alta",             type: "date" },
    { key: "personesEmpadronades",   label: "Personas empadronadas",  type: "number" },
    { key: "estat",                  label: "Estado",                 type: "select", options: ["pendent", "aprovat", "rebutjat"] },
  ],

  // 🚚 CAMBIO DOMICILIO
  canviDomicili: [
    { key: "adrecaAntiga", label: "Dirección antigua", type: "text" },
    { key: "adrecaNova",   label: "Dirección nueva",   type: "text" },
    { key: "municipi",     label: "Municipio",         type: "text" },
    { key: "dataCanvi",    label: "Fecha cambio",      type: "date" },
    { key: "estat",        label: "Estado",            type: "select", options: ["pendent", "aprovat", "rebutjat"] },
  ],

  // ⚖️ CERTIFICADO PENALES
  certificatPenals: [
    { key: "motiu",                 label: "Motivo",                type: "text" },
    { key: "organismeSollicitant",  label: "Organismo solicitante", type: "text" },
    { key: "dataSol·licitud",       label: "Fecha solicitud",       type: "date" },
    { key: "estat",                 label: "Estado",               type: "select", options: ["pendent", "aprovat", "rebutjat"] },
  ],

  // 📋 DENUNCIA ENVIADA
  denunciasEnviadas: [
    { key: "nombreDenunciante", label: "Denunciante",       type: "text" },
    { key: "dniDenunciante",    label: "DNI denunciante",   type: "text" },
    { key: "nombreDenunciado",  label: "Denunciado",        type: "text" },
    { key: "dniDenunciado",     label: "DNI denunciado",    type: "text" },
    { key: "tipo",              label: "Tipo",              type: "text" },
    { key: "descripcion",       label: "Descripción",       type: "textarea" },
    { key: "estado",            label: "Estado",            type: "select", options: ["Pendiente", "Investigando", "Cerrada"] },
    { key: "destinatario",      label: "Destinatario",      type: "text" },
  ],
};

const nivelRiesgo = (c) => {
  const antecedentes = c.antecedentesPenales?.length ?? 0;
  const denuncias = c.denuncias?.length ?? 0;

  const score = antecedentes * 2 + denuncias;

  if (score === 0) {
    return { label: "Sin riesgo", color: "green" };
  }
  if (score <= 2) {
    return { label: "Bajo", color: "cyan" };
  }
  if (score <= 5) {
    return { label: "Medio", color: "gold" };
  }
  return { label: "Alto", color: "red" };
};

const TIPOS_DENUNCIA   = ["Robo", "Agresión", "Fraude", "Vandalismo", "Acoso", "Tráfico", "Otro"];
const ESTADOS_DENUNCIA = ["Pendiente", "Investigando", "Resuelta", "Archivada"];
const DENUNCIA_VACIA   = { titulo: "", tipo: "Robo", descripcion: "", estado: "Pendiente" };

export default function GestionTramites() {
  const [ciudadanos, setCiudadanos]           = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [ciudadanoSel, setCiudadanoSel]       = useState(null);
  const [tabDetalle, setTabDetalle]           = useState("info");
  const [modoEdicion, setModoEdicion]         = useState(false);
  const [formData, setFormData]               = useState({});
  const [guardando, setGuardando]             = useState(false);
  const [saveStatus, setSaveStatus]           = useState(null);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [tramiteEditando, setTramiteEditando] = useState(null);
  const [tramiteForm, setTramiteForm] = useState({});
  const [guardandoTramite, setGuardandoTramite] = useState(false);
  const [tabTramiteActivo, setTabTramiteActivo] = useState("naixement");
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
    setTabDetalle("tramites");
    setSaveStatus(null);
  };
  const TRAMITE_LABELS = Object.fromEntries(
  Object.values(CAMPOS_TRAMITES).flat().map(c => [c.key, c.label])
);

const TRAMITE_TIPOS = Object.fromEntries(
  TABS_TRAMITES.map(t => [t.key, t])
);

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

  const editarTramite = (tipo, index, datos) => {
  setTramiteEditando({ tipo, index });
  setTramiteForm({ ...datos });
};

const guardarTramite = async () => {
  setGuardandoTramite(true);
  try {
    const { tipo, index } = tramiteEditando;

    const res = await axios.put(
      `http://localhost:5000/api/policia/tramites/${ciudadanoSel._id}`,
      { tipo, index, datos: tramiteForm },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    sync(res.data.ciudadano || res.data);
    setTramiteEditando(null);
    alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);  
  } catch (err) {
    console.error(err);
  } finally {
    setGuardandoTramite(false);
  }
};

const eliminarTramiteItem = async (tipo, index) => {
  try {
    const res = await axios.delete(
      `http://localhost:5000/api/policia/tramites/${ciudadanoSel._id}`,
      {
        data: { tipo, index },
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    sync(res.data.ciudadano || res.data);
    alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
  } catch (err) {
    console.error(err);
  }
};

const cambiarEstadoTramite = async (tipo, index, estado) => {
  try {
    const res = await axios.patch(
      `http://localhost:5000/api/policia/tramites/${ciudadanoSel._id}/estado`,
      { tipo, index, estado },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    sync(res.data.ciudadano || res.data);
    alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
  } catch (err) {
    console.error(err);
  }
};

  const guardarCambios = async () => {
    setGuardando(true);
    try {
      const payload = { ...formData };
      delete payload.password;
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/tramites/${ciudadanoSel._id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sync(res.data.ciudadano || res.data);
      setModoEdicion(false);
      setSaveStatus("ok");
      alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
      setTimeout(() => setSaveStatus(null), 2500);
    } catch {
      setSaveStatus("error");
      alert("Error al guardar los cambios");
      setTimeout(() => setSaveStatus(null), 2500);
    } finally { setGuardando(false); }
  };

  const eliminarTramite = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/policia/ciudadanos/tramites${id}`,
        { headers: { Authorization: `Bearer ${token}` } });
      setCiudadanos(prev => prev.filter(c => c._id !== id));
      if (ciudadanoSel?._id === id) cerrarDetalle();
    } catch (err) { console.error(err); }
    finally { setConfirmEliminar(null); }
  };

  const marcarLeidos = async (tipo) => {
    if (!ciudadanoSel) return;
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/ciudadanos/tramites/${ciudadanoSel._id}/marcar-leidos`,
        { tipo },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sync(res.data.ciudadano || res.data);
    } catch (err) { console.error("marcarLeidos:", err); }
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
        {/* ══ MODAL EDICIÓN TRÁMITE ══ */}
{tramiteEditando && (
  <div className="tramite-modal-overlay" onClick={() => setTramiteEditando(null)}>
    <div className="tramite-modal" onClick={e => e.stopPropagation()}>

      <div className="tramite-modal-header">
        <h3>✏️ Editar trámite — {TRAMITE_TIPOS[tramiteEditando.tipo]?.label}</h3>
        <button className="tramite-modal-close" onClick={() => setTramiteEditando(null)}>×</button>
      </div>

      <div className="tramite-modal-body">
        {(CAMPOS_TRAMITES[tramiteEditando.tipo] || []).map(campo => (
          <div key={campo.key} className="tramite-modal-field">
            <label>{campo.label}</label>

            {campo.type === "text" && (
              <input
                type="text"
                value={tramiteForm[campo.key] || ""}
                onChange={e => setTramiteForm(prev => ({ ...prev, [campo.key]: e.target.value }))}
              />
            )}

            {campo.type === "textarea" && (
              <textarea
                value={tramiteForm[campo.key] || ""}
                onChange={e => setTramiteForm(prev => ({ ...prev, [campo.key]: e.target.value }))}
              />
            )}

            {campo.type === "date" && (
              <input
                type="date"
                value={tramiteForm[campo.key] ? tramiteForm[campo.key].slice(0, 10) : ""}
                onChange={e => setTramiteForm(prev => ({ ...prev, [campo.key]: e.target.value }))}
              />
            )}

            {campo.type === "number" && (
              <input
                type="number"
                value={tramiteForm[campo.key] || ""}
                onChange={e => setTramiteForm(prev => ({ ...prev, [campo.key]: Number(e.target.value) }))}
              />
            )}

            {campo.type === "checkbox" && (
              <input
                type="checkbox"
                checked={!!tramiteForm[campo.key]}
                onChange={e => setTramiteForm(prev => ({ ...prev, [campo.key]: e.target.checked }))}
              />
            )}

            {campo.type === "select" && (
              <select
                value={tramiteForm[campo.key] || ""}
                onChange={e => setTramiteForm(prev => ({ ...prev, [campo.key]: e.target.value }))}
              >
                <option value="">-- Selecciona --</option>
                {campo.options.map(op => (
                  <option key={op} value={op}>{op}</option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>

      <div className="tramite-modal-footer">
        <button className="tramite-btn edit" onClick={guardarTramite} disabled={guardandoTramite}>
          {guardandoTramite ? "⏳ Guardando..." : "💾 Guardar cambios"}
        </button>
        <button className="tramite-btn delete" onClick={() => setTramiteEditando(null)}>
          ✕ Cancelar
        </button>
      </div>

    </div>
  </div>
)}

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
 

  <button
    className={`gciu-detalle-tab ${tabDetalle === "tramites" ? "active" : ""}`}
    onClick={() => setTabDetalle("tramites")}
  >
    📄 Trámites
  </button>
</div>

{/* ───────────────── INFO TAB ───────────────── */}
{tabDetalle === "info" && (
  <div className="gciu-tab-info">
    {/* aquí tu contenido info si lo tienes */}
  </div>
)}

{/* ───────────────── TRÁMITES TAB ───────────────── */}
{tabDetalle === "tramites" && (
  <div className="gciu-tab-tramites">

    {/* SUB TABS */}
    <div className="tramites-tabs">
      {TABS_TRAMITES.map(tab => (
        <button
          key={tab.key}
          className={`tramite-tab ${tabTramiteActivo === tab.key ? "active" : ""}`}
          onClick={() => setTabTramiteActivo(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>

    {/* CONTENIDO */}
    <div className="tramites-contenido">

      {(ciudadanoSel?.FormularisTramit?.[tabTramiteActivo] || []).length === 0 ? (
        <div className="gciu-array-empty">
          <span>📁</span>
          <p>No hay trámites en esta categoría</p>
        </div>
      ) : (
        (ciudadanoSel?.FormularisTramit?.[tabTramiteActivo] || []).map((datos, i) => (
          <div key={i} className="tramite-card">

            <div className="tramite-card-header">
              <div className="tramite-card-title">
                <span className="tramite-tipo-icon">
                  {TRAMITE_TIPOS[tabTramiteActivo]?.icon || "📄"}
                </span>
                <span className="tramite-tipo-label">
                  {TRAMITE_TIPOS[tabTramiteActivo]?.label}
                </span>
              </div>

             <div className="tramite-actions">
              <button className="tramite-btn edit"    onClick={() => editarTramite(tabTramiteActivo, i, datos)}>✏️ Editar</button>
              <button className="tramite-btn pendent" onClick={() => cambiarEstadoTramite(tabTramiteActivo, i, "pendent")}>⏳ Pendent</button>
              <button className="tramite-btn aprovat" onClick={() => cambiarEstadoTramite(tabTramiteActivo, i, "aprovat")}>✅ Aprovat</button>
              <button className="tramite-btn rebutjat" onClick={() => cambiarEstadoTramite(tabTramiteActivo, i, "rebutjat")}>❌ Rebutjat</button>
              <button className="tramite-btn delete"  onClick={() => eliminarTramiteItem(tabTramiteActivo, i)}>🗑️ Eliminar</button>
            </div>
            </div>

            {renderCamposTramite(datos)}

          </div>
        ))
      )}

    </div>
  </div>
)}

            </>
          )}
        </div>
      </div>
    </div>
  );
}