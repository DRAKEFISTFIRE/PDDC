import React, { useState, useEffect } from "react";
import NavbarPolicia from "../../menu-componentePolicia/NavbarPolicia.jsx";
import axios from "axios";
import "./GestionCasos.css";

// ── Utilidades ──
const formatFecha = (f) =>
  f ? new Date(f).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }) : "-";

const badgeEstado = (e) => {
  const s = e?.toLowerCase();
  if (s === "resuelto")   return "badge-resuelto";
  if (s === "activo")     return "badge-activo";
  if (s === "en proceso") return "badge-proceso";
  if (s === "cerrado")    return "badge-cerrado";
  return "badge-proceso";
};

const badgePrio = (p) => {
  const s = p?.toLowerCase();
  if (s === "alta")  return "prio-alta";
  if (s === "media") return "prio-media";
  return "prio-baja";
};

const ESTADOS   = ["Activo", "En proceso", "Resuelto", "Cerrado"];
const PRIORIDADES = ["Alta", "Media", "Baja"];
const TIPOS     = ["Robo", "Agresión", "Accidente", "Disturbio", "Tráfico", "Otro"];
const FILTROS_ESTADO = ["Todos", ...ESTADOS];
const FILTROS_PRIO   = ["Todas", ...PRIORIDADES];

// ── Tabs del detalle ──
const TABS_DETALLE = [
  { key: "info",         label: "📋 Info" },
  { key: "victimas",     label: "👤 Víctimas" },
  { key: "sospechosos",  label: "🕵️ Sospechosos" },
  { key: "evidencias",   label: "🔍 Evidencias" },
  { key: "historial",    label: "📜 Historial" },
];

// ── Estado inicial de un caso nuevo ──
const CASO_VACIO = {
  titulo: "", descripcion: "", tipo: "Robo",
  prioridad: "Media", estado: "Activo", ubicacion: "",
};

export default function GestionCasos() {
  const [casos, setCasos]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [casoSel, setCasoSel]           = useState(null);     // caso abierto en detalle
  const [tabDetalle, setTabDetalle]     = useState("info");
  const [modoEdicion, setModoEdicion]   = useState(false);
  const [formData, setFormData]         = useState({});
  const [guardando, setGuardando]       = useState(false);
  const [saveStatus, setSaveStatus]     = useState(null);     // null | ok | error
  const [modalNuevo, setModalNuevo]     = useState(false);
  const [formNuevo, setFormNuevo]       = useState(CASO_VACIO);
  const [creando, setCreando]           = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null); // id del caso a eliminar

  // Filtros
  const [busqueda, setBusqueda]         = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPrio, setFiltroPrio]     = useState("Todas");
  const [vistaGrid, setVistaGrid]       = useState(false);

  // Nuevo item (víctima / sospechoso / evidencia)
  const [nuevoItem, setNuevoItem]       = useState("");
  const [itemTab, setItemTab]           = useState(null); // tab en la que se añade

  const token = localStorage.getItem("token");

  // ── Cargar casos ──
  useEffect(() => {
    cargarCasos();
  }, []);

  const cargarCasos = async () => {
    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/policia/repartir-casos-global", {},
        { headers: { Authorization: `Bearer ${token}` } }
      ).catch(() => {});
      const res = await axios.get("http://localhost:5000/api/policia/mis-casos",
        { headers: { Authorization: `Bearer ${token}` } });
      setCasos(res.data.casos || []);
    } catch { setCasos([]); }
    finally { setLoading(false); }
  };

  // ── Seleccionar caso ──
  const abrirCaso = (caso) => {
    setCasoSel(caso);
    setFormData({ ...caso });
    setModoEdicion(false);
    setTabDetalle("info");
    setSaveStatus(null);
  };

  const cerrarDetalle = () => {
    setCasoSel(null);
    setModoEdicion(false);
    setFormData({});
  };

  // ── Guardar cambios ──
  const guardarCambios = async () => {
    setGuardando(true);
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/casos/${casoSel._id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const actualizado = res.data.caso || res.data;
      alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
      setCasos(prev => prev.map(c => c._id === casoSel._id ? actualizado : c));
      setCasoSel(actualizado);
      setFormData({ ...actualizado });
      setModoEdicion(false);
      setSaveStatus("ok");
      setTimeout(() => setSaveStatus(null), 2500);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus(null), 2500);
    } finally { setGuardando(false); }
  };

  // ── Cambio rápido de estado desde la lista ──
  const cambiarEstadoRapido = async (caso, nuevoEstado, e) => {
    e.stopPropagation();
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/casos/${caso._id}`,
        { ...caso, estado: nuevoEstado },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const actualizado = res.data.caso || res.data;
      alert(`Has obtenido ${res.data.recompensa.xp} XP y ${res.data.recompensa.puntos} puntos`);
      setCasos(prev => prev.map(c => c._id === caso._id ? actualizado : c));
      if (casoSel?._id === caso._id) {
        setCasoSel(actualizado);
        setFormData({ ...actualizado });
      }
    } catch (err) { console.error(err); }
  };

 const eliminarCaso = async (id) => {
  try {
    const res = await axios.delete(
      `http://localhost:5000/api/policia/casos/${id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const { recompensa, msg } = res.data;

    alert(`${msg}\nHas obtenido ${recompensa.xp} XP y ${recompensa.puntos} puntos`);

    setCasos(prev => prev.filter(c => c._id !== id));

    if (casoSel?._id === id) cerrarDetalle();

  } catch (err) {
    console.error(err);
    alert("Error al eliminar el caso");
  } finally {
    setConfirmEliminar(null);
  }
};
  // ── Crear caso nuevo ──
  const crearCaso = async () => {
    if (!formNuevo.titulo.trim()) return;
    setCreando(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/policia/casos",
        formNuevo,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const nuevo = res.data.caso || res.data;
      setCasos(prev => [nuevo, ...prev]);
      setModalNuevo(false);
      setFormNuevo(CASO_VACIO);
      abrirCaso(nuevo);
    } catch (err) { console.error(err); }
    finally { setCreando(false); }
  };

  // ── Añadir ítem a array (víctimas, sospechosos, evidencias) ──
  const añadirItem = async (campo) => {
    if (!nuevoItem.trim()) return;
    const actualizado = {
      ...formData,
      [campo]: [...(formData[campo] || []), nuevoItem.trim()],
    };
    setFormData(actualizado);
    setNuevoItem("");
    // Guardar inmediatamente
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/casos/${casoSel._id}`,
        actualizado,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const upd = res.data.caso || res.data;
      setCasos(prev => prev.map(c => c._id === casoSel._id ? upd : c));
      setCasoSel(upd);
      setFormData({ ...upd });
    } catch (err) { console.error(err); }
  };

  const eliminarItem = async (campo, idx) => {
    const actualizado = {
      ...formData,
      [campo]: (formData[campo] || []).filter((_, i) => i !== idx),
    };
    setFormData(actualizado);
    try {
      const res = await axios.put(
        `http://localhost:5000/api/policia/casos/${casoSel._id}`,
        actualizado,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const upd = res.data.caso || res.data;
      setCasos(prev => prev.map(c => c._id === casoSel._id ? upd : c));
      setCasoSel(upd);
      setFormData({ ...upd });
    } catch (err) { console.error(err); }
  };

  // ── Filtrado ──
  const casosFiltrados = casos.filter(c => {
    if (busqueda) {
      const q = busqueda.toLowerCase();
      if (!c.titulo?.toLowerCase().includes(q) &&
          !c.tipo?.toLowerCase().includes(q) &&
          !c.descripcion?.toLowerCase().includes(q)) return false;
    }
    if (filtroEstado !== "Todos" && c.estado?.toLowerCase() !== filtroEstado.toLowerCase()) return false;
    if (filtroPrio   !== "Todas" && c.prioridad?.toLowerCase() !== filtroPrio.toLowerCase()) return false;
    return true;
  });

  // ── Stats rápidas ──
  const stats = {
    total:    casos.length,
    activos:  casos.filter(c => c.estado?.toLowerCase() === "activo").length,
    proceso:  casos.filter(c => c.estado?.toLowerCase() === "en proceso").length,
    resueltos:casos.filter(c => c.estado?.toLowerCase() === "resuelto").length,
  };

  return (
    <div className="gc-page">
      <NavbarPolicia />

      <div className="gc-layout">

        {/* ══ COLUMNA IZQUIERDA: lista ══ */}
        <div className="gc-col-lista">

          {/* Stats */}
          <div className="gc-stats-bar">
            {[
              { label: "Total",     val: stats.total,     color: "cyan" },
              { label: "Activos",   val: stats.activos,   color: "gold" },
              { label: "En proceso",val: stats.proceso,   color: "purple" },
              { label: "Resueltos", val: stats.resueltos, color: "green" },
            ].map(s => (
              <div key={s.label} className="gc-stat">
                <span className={`gc-stat-num ${s.color}`}>{s.val}</span>
                <span className="gc-stat-label">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Cabecera + acciones */}
          <div className="gc-lista-header">
            <div className="gc-search-wrap">
              <span className="gc-search-icon">🔍</span>
              <input
                className="gc-search"
                placeholder="Buscar caso..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
              {busqueda && <button className="gc-search-clear" onClick={() => setBusqueda("")}>×</button>}
            </div>
          </div>

          {/* Filtros */}
          <div className="gc-filtros">
            <div className="gc-filtro-grupo">
              <label className="gc-filtro-label">Estado</label>
              <select className="gc-filtro-select" value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}>
                {FILTROS_ESTADO.map(e => <option key={e}>{e}</option>)}
              </select>
            </div>
            <div className="gc-filtro-grupo">
              <label className="gc-filtro-label">Prioridad</label>
              <select className="gc-filtro-select" value={filtroPrio} onChange={e => setFiltroPrio(e.target.value)}>
                {FILTROS_PRIO.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="gc-vista-toggle">
              <button className={`gc-vista-btn ${!vistaGrid ? "activo" : ""}`} onClick={() => setVistaGrid(false)} title="Lista">☰</button>
              <button className={`gc-vista-btn ${vistaGrid ? "activo" : ""}`}  onClick={() => setVistaGrid(true)}  title="Grid">⊞</button>
            </div>
          </div>

          {/* Lista / Grid */}
          {loading ? (
            <div className="gc-loading"><div className="gc-loader" /><span>Cargando casos...</span></div>
          ) : casosFiltrados.length === 0 ? (
            <div className="gc-empty">
              <span className="gc-empty-icon">📁</span>
              <p>{casos.length === 0 ? "No tienes casos asignados" : "Sin resultados con esos filtros"}</p>
              {casos.length > 0 && (
                <button className="gc-btn-reset" onClick={() => { setBusqueda(""); setFiltroEstado("Todos"); setFiltroPrio("Todas"); }}>
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <div className={`gc-lista ${vistaGrid ? "grid" : "list"}`}>
              {casosFiltrados.map(caso => {
                const activo = casoSel?._id === caso._id;
                return (
                  <div
                    key={caso._id}
                    className={`gc-caso-card ${activo ? "activo" : ""}`}
                    onClick={() => abrirCaso(caso)}
                  >
                    {/* Indicador de prioridad lateral */}
                    <div className={`gc-prio-bar prio-bar-${caso.prioridad?.toLowerCase()}`} />

                    <div className="gc-caso-body">
                      <div className="gc-caso-top">
                        <span className="gc-caso-titulo">{caso.titulo}</span>
                        <div className="gc-caso-badges">
                          <span className={`gc-badge ${badgePrio(caso.prioridad)}`}>{caso.prioridad}</span>
                          <span className={`gc-badge ${badgeEstado(caso.estado)}`}>{caso.estado}</span>
                        </div>
                      </div>

                      {caso.descripcion && (
                        <p className="gc-caso-desc">
                          {caso.descripcion.slice(0, 70)}{caso.descripcion.length > 70 ? "…" : ""}
                        </p>
                      )}

                      <div className="gc-caso-footer">
                        <span className="gc-caso-tipo">📋 {caso.tipo || "-"}</span>
                        <span className="gc-caso-fecha">{formatFecha(caso.fechaCreacion)}</span>
                      </div>

                      {/* Cambio rápido de estado */}
                      <div className="gc-estado-rapido">
                        {ESTADOS.map(est => (
                          <button
                            key={est}
                            className={`gc-est-pill ${caso.estado === est ? "activo" : ""}`}
                            onClick={e => cambiarEstadoRapido(caso, est, e)}
                          >{est}</button>
                        ))}
                      </div>
                    </div>

                    {/* Botón eliminar */}
                    <button
                      className="gc-caso-delete"
                      onClick={e => { e.stopPropagation(); setConfirmEliminar(caso._id); }}
                      title="Eliminar caso"
                    >🗑️</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ══ COLUMNA DERECHA: detalle / editor ══ */}
        <div className={`gc-col-detalle ${casoSel ? "visible" : ""}`}>
          {!casoSel ? (
            <div className="gc-detalle-placeholder">
              <div className="gc-placeholder-icon">📂</div>
              <p className="gc-placeholder-text">Selecciona un caso para ver sus detalles</p>
              <p className="gc-placeholder-hint">Haz clic en cualquier caso de la lista</p>
            </div>
          ) : (
            <>
              {/* Cabecera del detalle */}
              <div className="gc-detalle-header">
                <div className="gc-detalle-title-row">
                  <div className="gc-detalle-title-info">
                    <div className="gc-detalle-badges">
                      <span className={`gc-badge ${badgePrio(casoSel.prioridad)}`}>{casoSel.prioridad}</span>
                      <span className={`gc-badge ${badgeEstado(casoSel.estado)}`}>{casoSel.estado}</span>
                      {casoSel.tipo && <span className="gc-badge badge-tipo-small">{casoSel.tipo}</span>}
                    </div>
                    <h2 className="gc-detalle-titulo">{casoSel.titulo}</h2>
                    <span className="gc-detalle-fecha">Creado el {formatFecha(casoSel.fechaCreacion)}</span>
                  </div>
                  <div className="gc-detalle-acciones">
                    {!modoEdicion ? (
                      <button className="gc-btn-editar" onClick={() => setModoEdicion(true)}>✏️ Editar</button>
                    ) : (
                      <>
                        <button
                          className={`gc-btn-guardar ${saveStatus === "ok" ? "ok" : ""} ${saveStatus === "error" ? "err" : ""} ${guardando ? "saving" : ""}`}
                          onClick={guardarCambios}
                          disabled={guardando}
                        >
                          {guardando ? "⏳ Guardando..." : saveStatus === "ok" ? "✅ Guardado" : saveStatus === "error" ? "❌ Error" : "💾 Guardar"}
                        </button>
                        <button className="gc-btn-cancelar" onClick={() => { setModoEdicion(false); setFormData({ ...casoSel }); }}>✕ Cancelar</button>
                      </>
                    )}
                    <button className="gc-btn-cerrar" onClick={cerrarDetalle}>×</button>
                  </div>
                </div>

                {/* Stats del caso */}
                <div className="gc-caso-stats">
                  {[
                    { label: "Víctimas",    val: casoSel.victimas?.length    ?? 0, color: "red" },
                    { label: "Sospechosos", val: casoSel.sospechosos?.length ?? 0, color: "gold" },
                    { label: "Evidencias",  val: casoSel.evidencias?.length  ?? 0, color: "purple" },
                    { label: "Asignados",   val: casoSel.asignadoA?.length   ?? 0, color: "cyan" },
                  ].map(s => (
                    <div key={s.label} className="gc-caso-stat">
                      <span className={`gc-caso-stat-num ${s.color}`}>{s.val}</span>
                      <span className="gc-caso-stat-label">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tabs del detalle */}
              <div className="gc-detalle-tabs">
                {TABS_DETALLE.map(tab => (
                  <button
                    key={tab.key}
                    className={`gc-detalle-tab ${tabDetalle === tab.key ? "active" : ""}`}
                    onClick={() => { setTabDetalle(tab.key); setNuevoItem(""); setItemTab(null); }}
                  >{tab.label}</button>
                ))}
              </div>

              {/* Contenido del tab */}
              <div className="gc-detalle-content">

                {/* ── TAB INFO ── */}
                {tabDetalle === "info" && (
                  <div className="gc-tab-info">
                    {modoEdicion ? (
                      <div className="gc-edit-form">
                        <div className="gc-field-grupo titulo-grupo">
                          <label className="gc-field-label">Título del caso</label>
                          <input className="gc-field-input" value={formData.titulo || ""} onChange={e => setFormData(p => ({ ...p, titulo: e.target.value }))} placeholder="Título del caso" />
                        </div>

                        <div className="gc-fields-row">
                          <div className="gc-field-grupo">
                            <label className="gc-field-label">Tipo</label>
                            <select className="gc-field-select" value={formData.tipo || ""} onChange={e => setFormData(p => ({ ...p, tipo: e.target.value }))}>
                              {TIPOS.map(t => <option key={t}>{t}</option>)}
                            </select>
                          </div>
                          <div className="gc-field-grupo">
                            <label className="gc-field-label">Prioridad</label>
                            <select className="gc-field-select" value={formData.prioridad || ""} onChange={e => setFormData(p => ({ ...p, prioridad: e.target.value }))}>
                              {PRIORIDADES.map(p => <option key={p}>{p}</option>)}
                            </select>
                          </div>
                          <div className="gc-field-grupo">
                            <label className="gc-field-label">Estado</label>
                            <select className="gc-field-select" value={formData.estado || ""} onChange={e => setFormData(p => ({ ...p, estado: e.target.value }))}>
                              {ESTADOS.map(e => <option key={e}>{e}</option>)}
                            </select>
                          </div>
                        </div>

                        <div className="gc-field-grupo">
                          <label className="gc-field-label">Descripción</label>
                          <textarea className="gc-field-textarea" rows={4} value={formData.descripcion || ""} onChange={e => setFormData(p => ({ ...p, descripcion: e.target.value }))} placeholder="Descripción detallada del caso..." />
                        </div>

                        <div className="gc-field-grupo">
                          <label className="gc-field-label">Ubicación (lat,lng)</label>
                          <input className="gc-field-input" value={formData.ubicacion || ""} onChange={e => setFormData(p => ({ ...p, ubicacion: e.target.value }))} placeholder="41.38510, 2.17340" />
                        </div>
                      </div>
                    ) : (
                      <div className="gc-info-view">
                        <div className="gc-info-grid">
                          {[
                            { label: "Tipo",       val: casoSel.tipo || "-" },
                            { label: "Estado",     val: casoSel.estado || "-" },
                            { label: "Prioridad",  val: casoSel.prioridad || "-" },
                            { label: "Creado",     val: formatFecha(casoSel.fechaCreacion) },
                            { label: "Actualizado",val: formatFecha(casoSel.updatedAt) },
                            { label: "Ubicación",  val: casoSel.ubicacion || "Sin ubicación" },
                          ].map(({ label, val }) => (
                            <div key={label} className="gc-info-item">
                              <span className="gc-info-label">{label}</span>
                              <span className="gc-info-val">{val}</span>
                            </div>
                          ))}
                        </div>

                        {casoSel.descripcion && (
                          <div className="gc-info-desc">
                            <span className="gc-info-desc-label">Descripción</span>
                            <p className="gc-info-desc-text">{casoSel.descripcion}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ── TAB VÍCTIMAS ── */}
                {tabDetalle === "victimas" && (
                  <div className="gc-tab-array">
                    <div className="gc-array-header">
                      <span className="gc-array-count">{formData.victimas?.length ?? 0} víctimas registradas</span>
                    </div>
                    <div className="gc-array-list">
                      {(formData.victimas || []).length === 0 ? (
                        <div className="gc-array-empty">No hay víctimas registradas</div>
                      ) : (
                        (formData.victimas || []).map((v, i) => (
                          <div key={i} className="gc-array-item">
                            <span className="gc-array-item-icon">👤</span>
                            <span className="gc-array-item-text">{typeof v === "object" ? (v.nombre || JSON.stringify(v)) : v}</span>
                            <button className="gc-array-item-del" onClick={() => eliminarItem("victimas", i)}>×</button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="gc-array-add">
                      <input
                        className="gc-field-input"
                        placeholder="Nombre de la víctima..."
                        value={itemTab === "victimas" ? nuevoItem : ""}
                        onFocus={() => setItemTab("victimas")}
                        onChange={e => setNuevoItem(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && añadirItem("victimas")}
                      />
                      <button className="gc-btn-add" onClick={() => añadirItem("victimas")}>+ Añadir</button>
                    </div>
                  </div>
                )}

                {/* ── TAB SOSPECHOSOS ── */}
                {tabDetalle === "sospechosos" && (
                  <div className="gc-tab-array">
                    <div className="gc-array-header">
                      <span className="gc-array-count">{formData.sospechosos?.length ?? 0} sospechosos registrados</span>
                    </div>
                    <div className="gc-array-list">
                      {(formData.sospechosos || []).length === 0 ? (
                        <div className="gc-array-empty">No hay sospechosos registrados</div>
                      ) : (
                        (formData.sospechosos || []).map((s, i) => (
                          <div key={i} className="gc-array-item sospechoso">
                            <span className="gc-array-item-icon">🕵️</span>
                            <span className="gc-array-item-text">{typeof s === "object" ? (s.nombre || JSON.stringify(s)) : s}</span>
                            <button className="gc-array-item-del" onClick={() => eliminarItem("sospechosos", i)}>×</button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="gc-array-add">
                      <input
                        className="gc-field-input"
                        placeholder="Nombre del sospechoso..."
                        value={itemTab === "sospechosos" ? nuevoItem : ""}
                        onFocus={() => setItemTab("sospechosos")}
                        onChange={e => setNuevoItem(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && añadirItem("sospechosos")}
                      />
                      <button className="gc-btn-add" onClick={() => añadirItem("sospechosos")}>+ Añadir</button>
                    </div>
                  </div>
                )}

                {/* ── TAB EVIDENCIAS ── */}
                {tabDetalle === "evidencias" && (
                  <div className="gc-tab-array">
                    <div className="gc-array-header">
                      <span className="gc-array-count">{formData.evidencias?.length ?? 0} evidencias registradas</span>
                    </div>
                    <div className="gc-array-list">
                      {(formData.evidencias || []).length === 0 ? (
                        <div className="gc-array-empty">No hay evidencias registradas</div>
                      ) : (
                        (formData.evidencias || []).map((ev, i) => (
                          <div key={i} className="gc-array-item evidencia">
                            <span className="gc-array-item-icon">🔍</span>
                            <span className="gc-array-item-text">{typeof ev === "object" ? (ev.descripcion || JSON.stringify(ev)) : ev}</span>
                            <button className="gc-array-item-del" onClick={() => eliminarItem("evidencias", i)}>×</button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="gc-array-add">
                      <input
                        className="gc-field-input"
                        placeholder="Descripción de la evidencia..."
                        value={itemTab === "evidencias" ? nuevoItem : ""}
                        onFocus={() => setItemTab("evidencias")}
                        onChange={e => setNuevoItem(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && añadirItem("evidencias")}
                      />
                      <button className="gc-btn-add" onClick={() => añadirItem("evidencias")}>+ Añadir</button>
                    </div>
                  </div>
                )}

                {/* ── TAB HISTORIAL ── */}
                {tabDetalle === "historial" && (
                  <div className="gc-tab-historial">
                    {(!casoSel.historial || casoSel.historial.length === 0) ? (
                      <div className="gc-array-empty">Sin entradas en el historial</div>
                    ) : (
                      <div className="gc-historial-timeline">
                        {casoSel.historial.map((h, i) => (
                          <div key={i} className="gc-historial-item">
                            <div className="gc-historial-dot" />
                            <div className="gc-historial-body">
                              <span className="gc-historial-texto">{typeof h === "object" ? (h.descripcion || h.accion || JSON.stringify(h)) : h}</span>
                              {h.fecha && <span className="gc-historial-fecha">{formatFecha(h.fecha)}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ══ MODAL NUEVO CASO ══ */}
      {modalNuevo && (
        <div className="gc-modal-overlay" onClick={() => setModalNuevo(false)}>
          <div className="gc-modal" onClick={e => e.stopPropagation()}>
            <div className="gc-modal-header">
              <h3 className="gc-modal-titulo">📁 Nuevo caso</h3>
              <button className="gc-modal-close" onClick={() => setModalNuevo(false)}>×</button>
            </div>

            <div className="gc-modal-body">
              <div className="gc-field-grupo">
                <label className="gc-field-label">Título *</label>
                <input className="gc-field-input" placeholder="Título del caso" value={formNuevo.titulo} onChange={e => setFormNuevo(p => ({ ...p, titulo: e.target.value }))} />
              </div>

              <div className="gc-fields-row">
                <div className="gc-field-grupo">
                  <label className="gc-field-label">Tipo</label>
                  <select className="gc-field-select" value={formNuevo.tipo} onChange={e => setFormNuevo(p => ({ ...p, tipo: e.target.value }))}>
                    {TIPOS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="gc-field-grupo">
                  <label className="gc-field-label">Prioridad</label>
                  <select className="gc-field-select" value={formNuevo.prioridad} onChange={e => setFormNuevo(p => ({ ...p, prioridad: e.target.value }))}>
                    {PRIORIDADES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className="gc-field-grupo">
                <label className="gc-field-label">Descripción</label>
                <textarea className="gc-field-textarea" rows={3} placeholder="Descripción del caso..." value={formNuevo.descripcion} onChange={e => setFormNuevo(p => ({ ...p, descripcion: e.target.value }))} />
              </div>

              <div className="gc-field-grupo">
                <label className="gc-field-label">Ubicación (lat,lng)</label>
                <input className="gc-field-input" placeholder="41.38510, 2.17340" value={formNuevo.ubicacion} onChange={e => setFormNuevo(p => ({ ...p, ubicacion: e.target.value }))} />
              </div>
            </div>

            <div className="gc-modal-footer">
              <button className="gc-btn-cancelar" onClick={() => setModalNuevo(false)}>Cancelar</button>
              <button
                className={`gc-btn-crear ${creando ? "saving" : ""} ${!formNuevo.titulo.trim() ? "disabled" : ""}`}
                onClick={crearCaso}
                disabled={creando || !formNuevo.titulo.trim()}
              >
                {creando ? "⏳ Creando..." : "✓ Crear caso"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ MODAL CONFIRMAR ELIMINAR ══ */}
      {confirmEliminar && (
        <div className="gc-modal-overlay" onClick={() => setConfirmEliminar(null)}>
          <div className="gc-modal gc-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="gc-modal-header">
              <h3 className="gc-modal-titulo">🗑️ Eliminar caso</h3>
              <button className="gc-modal-close" onClick={() => setConfirmEliminar(null)}>×</button>
            </div>
            <div className="gc-modal-body">
              <p className="gc-confirm-texto">¿Estás seguro de que quieres eliminar este caso? Esta acción no se puede deshacer.</p>
            </div>
            <div className="gc-modal-footer">
              <button className="gc-btn-cancelar" onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button className="gc-btn-eliminar" onClick={() => eliminarCaso(confirmEliminar)}>🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}