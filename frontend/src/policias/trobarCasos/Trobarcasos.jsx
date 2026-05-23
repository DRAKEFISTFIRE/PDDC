import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer, TileLayer, Marker, Popup,
  Circle, Polyline, useMap
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import NavbarPolicia from "../../menu-componentePolicia/NavbarPolicia.jsx";
import axios from "axios";
import "./TrobarCasos.css";

// ── Fix leaflet icons ──
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Iconos custom ──
const iconPolicia = L.divIcon({
  className: "",
  html: `<div class="map-pin pin-policia"><span>👮</span></div>`,
  iconSize: [44, 44], iconAnchor: [22, 44], popupAnchor: [0, -44],
});

const makeIconCaso = (prioridad, estado) => {
  const color =
    estado?.toLowerCase() === "resuelto" ? "resuelto" :
    prioridad?.toLowerCase() === "alta"  ? "alta"     :
    prioridad?.toLowerCase() === "media" ? "media"    : "baja";
  const emoji =
    estado?.toLowerCase() === "resuelto" ? "✅" :
    prioridad?.toLowerCase() === "alta"  ? "🔴" :
    prioridad?.toLowerCase() === "media" ? "🟡" : "🟢";
  return L.divIcon({
    className: "",
    html: `<div class="map-pin pin-caso pin-${color}"><span>${emoji}</span></div>`,
    iconSize: [38, 38], iconAnchor: [19, 38], popupAnchor: [0, -38],
  });
};

const iconDestino = L.divIcon({
  className: "",
  html: `<div class="map-pin pin-destino"><span>🎯</span></div>`,
  iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -40],
});

// ── Decodifica polyline encoded de OSRM ──
function decodePolyline(encoded) {
  let index = 0, lat = 0, lng = 0;
  const coords = [];
  while (index < encoded.length) {
    let shift = 0, result = 0, b;
    do { b = encoded.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; }
    while (b >= 0x20);
    lat += (result & 1) ? ~(result >> 1) : result >> 1;

    shift = 0; result = 0;
    do { b = encoded.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; }
    while (b >= 0x20);
    lng += (result & 1) ? ~(result >> 1) : result >> 1;

    coords.push([lat / 1e5, lng / 1e5]);
  }
  return coords;
}

// ── Componente para encuadrar la ruta ──
function FitRuta({ puntos }) {
  const map = useMap();
  useEffect(() => {
    if (puntos?.length > 1) {
      map.fitBounds(L.latLngBounds(puntos), { padding: [60, 60], duration: 1 });
    }
  }, [puntos]);
  return null;
}

// ── FlyTo helper ──
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target.center, target.zoom, { duration: 1.2 });
  }, [target]);
  return null;
}

// ── Utils ──
const parseCoords = (ubicacion) => {
  if (!ubicacion) return null;
  const parts = ubicacion.split(",").map(Number);
  return (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) ? parts : null;
};

const distKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371, toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const formatFecha = (f) =>
  f ? new Date(f).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }) : "-";

const formatMin = (seg) => {
  const m = Math.round(seg / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}min`;
};

const badgeEstado = (e) => {
  const s = e?.toLowerCase();
  if (s === "resuelto") return "badge-resuelto";
  if (s === "activo")   return "badge-activo";
  if (s === "cerrado")  return "badge-cerrado";
  return "badge-proceso";
};

const badgePrio = (p) => {
  const s = p?.toLowerCase();
  if (s === "alta")  return "prio-alta";
  if (s === "media") return "prio-media";
  return "prio-baja";
};

const TIPOS   = ["Todos", "Robo", "Agresión", "Accidente", "Disturbio", "Tráfico", "Otro"];
const ESTADOS = ["Todos", "Activo", "En proceso", "Resuelto", "Cerrado"];
const PRIOS   = ["Todas", "Alta", "Media", "Baja"];
const RADIOS  = [1, 2, 5, 10, 20, 50];

export default function TrobarCasos() {
  const [casos, setCasos]               = useState([]);
  const [loadingCasos, setLoadingCasos] = useState(true);
  const [geoState, setGeoState]         = useState("idle");
  const [miPosicion, setMiPosicion]     = useState(null);
  const [casoSel, setCasoSel]           = useState(null);
  const [flyTarget, setFlyTarget]       = useState(null);

  // Ruta
  const [rutaPuntos, setRutaPuntos]     = useState(null);   // [[lat,lng], ...]
  const [rutaInfo, setRutaInfo]         = useState(null);   // { distancia, tiempo }
  const [rutaCargando, setRutaCargando] = useState(false);
  const [modoRuta, setModoRuta]         = useState("driving"); // driving | foot
  const [fitRuta, setFitRuta]           = useState(null);   // puntos para fitBounds

  // Filtros
  const [busqueda, setBusqueda]         = useState("");
  const [filtroTipo, setFiltroTipo]     = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPrio, setFiltroPrio]     = useState("Todas");
  const [radio, setRadio]               = useState(5);
  const [soloRadio, setSoloRadio]       = useState(false);
  const [panelOpen, setPanelOpen]       = useState(true);

  const token = localStorage.getItem("token");

  // ── Geolocalización ──
  const pedirUbicacion = () => {
    if (!navigator.geolocation) { setGeoState("error"); return; }
    setGeoState("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => { setMiPosicion([pos.coords.latitude, pos.coords.longitude]); setGeoState("ok"); },
      (err) => { setGeoState(err.code === err.PERMISSION_DENIED ? "denied" : "error"); },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };
  useEffect(() => { pedirUbicacion(); }, []);

  // ── Cargar casos ──
  useEffect(() => {
    if (!token) return;
    const cargar = async () => {
      setLoadingCasos(true);
      try {
        await axios.post("http://localhost:5000/api/policia/repartir-casos-global", {},
          { headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
        const res = await axios.get("http://localhost:5000/api/policia/mis-casos",
          { headers: { Authorization: `Bearer ${token}` } });
        setCasos(res.data.casos || []);
      } catch { setCasos([]); }
      finally { setLoadingCasos(false); }
    };
    cargar();
  }, [token]);

  // ── Calcular ruta via OSRM ──
  const calcularRuta = async (desde, hasta, perfil = "driving") => {
    if (!desde || !hasta) return;
    setRutaCargando(true);
    setRutaPuntos(null);
    setRutaInfo(null);
    try {
      // OSRM: lon,lat (¡orden invertido!)
      const url = `https://router.project-osrm.org/route/v1/${perfil}/${desde[1]},${desde[0]};${hasta[1]},${hasta[0]}?overview=full&geometries=polyline`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.code !== "Ok" || !data.routes?.[0]) throw new Error("Sin ruta");
      const route = data.routes[0];
      const puntos = decodePolyline(route.geometry);
      setRutaPuntos(puntos);
      setRutaInfo({
        distancia: (route.distance / 1000).toFixed(2),
        tiempo: formatMin(route.duration),
      });
      setFitRuta(puntos);
    } catch (err) {
      console.error("Error calculando ruta:", err);
      setRutaInfo({ error: true });
    } finally {
      setRutaCargando(false);
    }
  };

  const limpiarRuta = () => {
    setRutaPuntos(null);
    setRutaInfo(null);
    setFitRuta(null);
  };

  // Recalcular ruta si cambia el modo o el caso seleccionado
  useEffect(() => {
    if (casoSel && miPosicion) {
      const destino = parseCoords(casoSel.ubicacion);
      if (destino && rutaPuntos) {
        calcularRuta(miPosicion, destino, modoRuta);
      }
    }
  }, [modoRuta]);

  // ── Filtrado ──
  const casosVisibles = casos.filter(c => {
    const coords = parseCoords(c.ubicacion);
    if (soloRadio && miPosicion && coords &&
      distKm(miPosicion[0], miPosicion[1], coords[0], coords[1]) > radio) return false;
    if (busqueda) {
      const q = busqueda.toLowerCase();
      if (!c.titulo?.toLowerCase().includes(q) &&
        !c.descripcion?.toLowerCase().includes(q) &&
        !c.tipo?.toLowerCase().includes(q)) return false;
    }
    if (filtroTipo   !== "Todos" && c.tipo?.toLowerCase()      !== filtroTipo.toLowerCase())   return false;
    if (filtroEstado !== "Todos" && c.estado?.toLowerCase()    !== filtroEstado.toLowerCase()) return false;
    if (filtroPrio   !== "Todas" && c.prioridad?.toLowerCase() !== filtroPrio.toLowerCase())   return false;
    return true;
  });

  const casosConCoords = casosVisibles.filter(c => parseCoords(c.ubicacion));

  const seleccionar = (caso) => {
    setCasoSel(caso);
    limpiarRuta();
    const coords = parseCoords(caso.ubicacion);
    if (coords) setFlyTarget({ center: coords, zoom: 15 });
  };

  const mapCenter = miPosicion ||
    parseCoords(casos.find(c => c.ubicacion)?.ubicacion) ||
    [41.3851, 2.1734];

  // ── Overlay geo ──
  const GeoOverlay = () => {
    if (geoState === "ok" || geoState === "requesting") return null;
    return (
      <div className="geo-overlay">
        <div className="geo-card">
          {geoState === "idle" && (<>
            <div className="geo-icon">📍</div>
            <h3 className="geo-titulo">Ubicación necesaria</h3>
            <p className="geo-desc">Para mostrarte los casos cercanos y tu posición en el mapa necesitamos acceder a tu ubicación.</p>
            <button className="geo-btn" onClick={pedirUbicacion}>Permitir ubicación</button>
          </>)}
          {geoState === "denied" && (<>
            <div className="geo-icon">🚫</div>
            <h3 className="geo-titulo">Permiso denegado</h3>
            <p className="geo-desc">Has bloqueado el acceso a tu ubicación. Ve a la configuración de tu navegador y permite el acceso.</p>
            <button className="geo-btn geo-btn-secondary" onClick={pedirUbicacion}>Volver a intentar</button>
            <p className="geo-hint">Configuración → Privacidad → Ubicación</p>
          </>)}
          {geoState === "error" && (<>
            <div className="geo-icon">⚠️</div>
            <h3 className="geo-titulo">No se pudo obtener la ubicación</h3>
            <p className="geo-desc">Ha ocurrido un error al obtener tu posición.</p>
            <button className="geo-btn" onClick={pedirUbicacion}>Reintentar</button>
          </>)}
        </div>
      </div>
    );
  };

  if (geoState === "requesting") {
    return (
      <div className="trobar-page">
        <NavbarPolicia />
        <div className="trobar-geoloading">
          <div className="geo-pulse-ring" />
          <div className="geo-pulse-inner">📍</div>
          <p className="geo-loading-text">Obteniendo tu ubicación...</p>
          <p className="geo-loading-hint">El navegador puede pedir permiso en la barra superior</p>
        </div>
      </div>
    );
  }

  return (
    <div className="trobar-page">
      <NavbarPolicia />
      <GeoOverlay />

      <div className={`trobar-layout ${!miPosicion ? "sin-geo" : ""}`}>

        {/* ══ PANEL LATERAL ══ */}
        <aside className={`trobar-panel ${panelOpen ? "open" : "closed"}`}>
          <button className="panel-toggle" onClick={() => setPanelOpen(!panelOpen)}>
            {panelOpen ? "‹" : "›"}
          </button>

          {panelOpen && (<>
            <div className="trobar-panel-header">
              <h2 className="trobar-title">🗺️ Mis Casos</h2>
              <div className="trobar-header-right">
                <span className="trobar-count">
                  <span className="trobar-count-num">{casosVisibles.length}</span> casos
                </span>
                <div className={`geo-status-dot ${geoState === "ok" ? "geo-ok" : "geo-off"}`}
                  title={geoState === "ok" ? "Ubicación activa" : "Sin ubicación"} />
              </div>
            </div>

            <div className="trobar-search-wrap">
              <span className="trobar-search-icon">🔍</span>
              <input className="trobar-search" placeholder="Buscar por título, tipo, descripción..."
                value={busqueda} onChange={e => setBusqueda(e.target.value)} />
              {busqueda && <button className="trobar-search-clear" onClick={() => setBusqueda("")}>×</button>}
            </div>

            <div className="trobar-filtros">
              {[
                { label: "Tipo",      val: filtroTipo,    set: setFiltroTipo,    opts: TIPOS },
                { label: "Estado",    val: filtroEstado,  set: setFiltroEstado,  opts: ESTADOS },
                { label: "Prioridad", val: filtroPrio,    set: setFiltroPrio,    opts: PRIOS },
              ].map(({ label, val, set, opts }) => (
                <div key={label} className="filtro-grupo">
                  <label className="filtro-label">{label}</label>
                  <select className="filtro-select" value={val} onChange={e => set(e.target.value)}>
                    {opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>

            {geoState === "ok" && (
              <div className="trobar-radio-wrap">
                <div className="radio-toggle-row">
                  <label className="radio-toggle-label">
                    <input type="checkbox" checked={soloRadio} onChange={e => setSoloRadio(e.target.checked)} className="radio-checkbox" />
                    <span className="radio-toggle-text">📍 Filtrar por radio</span>
                  </label>
                  <span className="radio-val">{radio} km</span>
                </div>
                {soloRadio && (<>
                  <input type="range" min="1" max="50" value={radio}
                    onChange={e => setRadio(Number(e.target.value))} className="radio-slider" />
                  <div className="radio-pills">
                    {RADIOS.map(r => (
                      <button key={r} className={`radio-pill ${radio === r ? "active" : ""}`}
                        onClick={() => setRadio(r)}>{r}km</button>
                    ))}
                  </div>
                </>)}
              </div>
            )}

            <div className="trobar-acciones">
              {geoState === "ok"
                ? <button className="btn-centrar" onClick={() => setFlyTarget({ center: miPosicion, zoom: 13 })}>🎯 Centrar en mi posición</button>
                : <button className="btn-centrar btn-pedir-geo" onClick={pedirUbicacion}>📍 Activar mi ubicación</button>
              }
            </div>

            <div className="trobar-lista">
              {loadingCasos ? (
                <div className="trobar-loading"><div className="trobar-loader" /><span>Cargando casos...</span></div>
              ) : casosVisibles.length === 0 ? (
                <div className="trobar-empty">
                  <span className="trobar-empty-icon">📭</span>
                  <p>{casos.length === 0 ? "No tienes casos asignados" : "No hay casos con esos filtros"}</p>
                  {casos.length > 0 && (
                    <button className="trobar-reset-filtros" onClick={() => {
                      setBusqueda(""); setFiltroTipo("Todos"); setFiltroEstado("Todos");
                      setFiltroPrio("Todas"); setSoloRadio(false);
                    }}>Limpiar filtros</button>
                  )}
                </div>
              ) : casosVisibles.map(caso => {
                const coords  = parseCoords(caso.ubicacion);
                const dist    = coords && miPosicion ? distKm(miPosicion[0], miPosicion[1], coords[0], coords[1]).toFixed(1) : null;
                const activo  = casoSel?._id === caso._id;
                return (
                  <div key={caso._id}
                    className={`caso-card ${activo ? "activo" : ""} ${!coords ? "sin-coords" : ""}`}
                    onClick={() => seleccionar(caso)}>
                    <div className="caso-card-top">
                      <div className="caso-card-info">
                        <span className="caso-card-titulo">{caso.titulo}</span>
                        <div className="caso-card-badges">
                          <span className={`caso-badge-mini ${badgePrio(caso.prioridad)}`}>{caso.prioridad}</span>
                          <span className={`caso-badge-mini ${badgeEstado(caso.estado)}`}>{caso.estado}</span>
                          {caso.tipo && <span className="caso-badge-mini badge-tipo">{caso.tipo}</span>}
                        </div>
                      </div>
                      <div className="caso-card-right">
                        {dist
                          ? <span className="caso-dist">📍 {dist} km</span>
                          : <span className="caso-sin-mapa" title="Sin ubicación">🔇</span>}
                      </div>
                    </div>
                    {caso.descripcion && (
                      <p className="caso-card-desc">{caso.descripcion.slice(0, 80)}{caso.descripcion.length > 80 ? "…" : ""}</p>
                    )}
                    <span className="caso-card-fecha">{formatFecha(caso.fechaCreacion)}</span>
                  </div>
                );
              })}
            </div>
          </>)}
        </aside>

        {/* ══ MAPA ══ */}
        <div className="trobar-mapa-wrap">
          <MapContainer center={mapCenter} zoom={12} className="trobar-mapa">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {flyTarget && !fitRuta && <FlyTo target={flyTarget} />}
            {fitRuta   && <FitRuta puntos={fitRuta} />}

            {/* Círculo de radio */}
            {soloRadio && miPosicion && (
              <Circle center={miPosicion} radius={radio * 1000}
                pathOptions={{ color: "rgba(56,232,255,0.6)", fillColor: "rgba(56,232,255,0.06)", fillOpacity: 1, weight: 1.5, dashArray: "6 4" }}
              />
            )}

            {/* Pin policía */}
            {miPosicion && (
              <Marker position={miPosicion} icon={iconPolicia}>
                <Popup className="mapa-popup">
                  <div className="popup-inner popup-policia">
                    <strong>👮 Tu posición</strong>
                    <span className="popup-coords">{miPosicion[0].toFixed(5)}, {miPosicion[1].toFixed(5)}</span>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Pins casos */}
            {casosConCoords.map(caso => {
              const coords = parseCoords(caso.ubicacion);
              const esDestino = casoSel?._id === caso._id && rutaPuntos;
              return (
                <Marker key={caso._id} position={coords}
                  icon={esDestino ? iconDestino : makeIconCaso(caso.prioridad, caso.estado)}
                  eventHandlers={{ click: () => seleccionar(caso) }}>
                  <Popup className="mapa-popup">
                    <div className={`popup-inner ${casoSel?._id === caso._id ? "popup-activo" : ""}`}>
                      <strong className="popup-titulo">{caso.titulo}</strong>
                      <div className="popup-badges">
                        <span className={`popup-badge ${badgePrio(caso.prioridad)}`}>{caso.prioridad}</span>
                        <span className={`popup-badge ${badgeEstado(caso.estado)}`}>{caso.estado}</span>
                      </div>
                      {caso.tipo        && <span className="popup-tipo">📋 {caso.tipo}</span>}
                      {caso.descripcion && <p className="popup-desc">{caso.descripcion.slice(0, 100)}{caso.descripcion.length > 100 ? "…" : ""}</p>}
                      {caso.victimas?.length > 0 && <span className="popup-dato">👤 {caso.victimas.length} víctima{caso.victimas.length > 1 ? "s" : ""}</span>}
                      <span className="popup-fecha">📅 {formatFecha(caso.fechaCreacion)}</span>
                      {miPosicion && <span className="popup-dist">📍 {distKm(miPosicion[0], miPosicion[1], coords[0], coords[1]).toFixed(2)} km de ti</span>}
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* ── RUTA DIBUJADA ── */}
            {rutaPuntos && (
              <>
                {/* Sombra/halo de la ruta */}
                <Polyline
                  positions={rutaPuntos}
                  pathOptions={{ color: "rgba(0,0,0,0.35)", weight: 10, lineCap: "round", lineJoin: "round" }}
                />
                {/* Línea principal */}
                <Polyline
                  positions={rutaPuntos}
                  pathOptions={{
                    color: modoRuta === "driving" ? "#38e8ff" : "#b088ff",
                    weight: 5,
                    lineCap: "round",
                    lineJoin: "round",
                    opacity: 0.95,
                  }}
                />
                {/* Línea de puntos animada encima */}
                <Polyline
                  positions={rutaPuntos}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 2,
                    dashArray: "10 14",
                    lineCap: "round",
                    opacity: 0.5,
                  }}
                />
              </>
            )}
          </MapContainer>

          {/* ── INFO RUTA FLOTANTE ── */}
          {(rutaCargando || rutaInfo) && (
            <div className={`ruta-info-flotante ${rutaCargando ? "cargando" : ""} ${rutaInfo?.error ? "error" : ""}`}>
              {rutaCargando && (
                <>
                  <div className="ruta-loader" />
                  <span className="ruta-info-texto">Calculando ruta...</span>
                </>
              )}
              {!rutaCargando && rutaInfo && !rutaInfo.error && (
                <>
                  <div className="ruta-info-dato">
                    <span className="ruta-icono">{modoRuta === "driving" ? "🚔" : "🚶"}</span>
                    <span className="ruta-dato-val">{rutaInfo.tiempo}</span>
                  </div>
                  <div className="ruta-info-sep" />
                  <div className="ruta-info-dato">
                    <span className="ruta-icono">📏</span>
                    <span className="ruta-dato-val">{rutaInfo.distancia} km</span>
                  </div>
                  <button className="ruta-cerrar" onClick={limpiarRuta} title="Cerrar ruta">×</button>
                </>
              )}
              {!rutaCargando && rutaInfo?.error && (
                <>
                  <span className="ruta-info-texto ruta-error">⚠️ No se pudo calcular la ruta</span>
                  <button className="ruta-cerrar" onClick={limpiarRuta}>×</button>
                </>
              )}
            </div>
          )}

          {/* Leyenda */}
          <div className="mapa-leyenda">
            {geoState === "ok" && <div className="leyenda-item"><span>👮</span><span>Tu posición</span></div>}
            <div className="leyenda-item"><span>🔴</span><span>Prioridad alta</span></div>
            <div className="leyenda-item"><span>🟡</span><span>Prioridad media</span></div>
            <div className="leyenda-item"><span>🟢</span><span>Prioridad baja</span></div>
            <div className="leyenda-item"><span>✅</span><span>Resuelto</span></div>
            {rutaPuntos && <div className="leyenda-item"><span className="ley-ruta-cyan">━━</span><span>Ruta</span></div>}
          </div>

          {/* Panel detalle flotante */}
          {casoSel && (
            <div className="caso-detalle-flotante">
              <button className="detalle-close" onClick={() => { setCasoSel(null); limpiarRuta(); }}>×</button>
              <div className="detalle-header">
                <span className="detalle-titulo">{casoSel.titulo}</span>
                <div className="detalle-badges">
                  <span className={`caso-badge-mini ${badgePrio(casoSel.prioridad)}`}>{casoSel.prioridad}</span>
                  <span className={`caso-badge-mini ${badgeEstado(casoSel.estado)}`}>{casoSel.estado}</span>
                </div>
              </div>

              {/* ── BLOQUE DE RUTA ── */}
              {miPosicion && parseCoords(casoSel.ubicacion) && (
                <div className="ruta-bloque">
                  <div className="ruta-modos">
                    <button
                      className={`ruta-modo-btn ${modoRuta === "driving" ? "activo" : ""}`}
                      onClick={() => setModoRuta("driving")}
                    >🚔 Coche</button>
                    <button
                      className={`ruta-modo-btn ${modoRuta === "foot" ? "activo" : ""}`}
                      onClick={() => setModoRuta("foot")}
                    >🚶 A pie</button>
                  </div>
                  <div className="ruta-acciones">
                    <button
                      className={`btn-calcular-ruta ${rutaCargando ? "cargando" : ""} ${rutaPuntos ? "activa" : ""}`}
                      disabled={rutaCargando}
                      onClick={() => {
                        const destino = parseCoords(casoSel.ubicacion);
                        calcularRuta(miPosicion, destino, modoRuta);
                      }}
                    >
                      {rutaCargando ? "⏳ Calculando..." : rutaPuntos ? "🔄 Recalcular" : "🗺️ Trazar ruta"}
                    </button>
                    {rutaPuntos && (
                      <button className="btn-gmaps"
                        onClick={() => {
                          const [lat, lng] = parseCoords(casoSel.ubicacion);
                          window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, "_blank");
                        }}
                      >↗ Google Maps</button>
                    )}
                  </div>
                </div>
              )}

              <div className="detalle-grid">
                {[
                  { label: "Tipo",        val: casoSel.tipo || "-" },
                  { label: "Creado",      val: formatFecha(casoSel.fechaCreacion) },
                  { label: "Víctimas",    val: casoSel.victimas?.length ?? 0 },
                  { label: "Sospechosos", val: casoSel.sospechosos?.length ?? 0 },
                  { label: "Evidencias",  val: casoSel.evidencias?.length ?? 0 },
                  { label: "Asignados",   val: casoSel.asignadoA?.length ?? 0 },
                ].map(({ label, val }) => (
                  <div key={label} className="detalle-item">
                    <span className="det-label">{label}</span>
                    <span className="det-val">{val}</span>
                  </div>
                ))}
              </div>

              {casoSel.descripcion && <p className="detalle-desc">{casoSel.descripcion}</p>}
              {miPosicion && parseCoords(casoSel.ubicacion) && (
                <div className="detalle-distancia">
                  📍 {distKm(miPosicion[0], miPosicion[1], ...parseCoords(casoSel.ubicacion)).toFixed(2)} km en línea recta
                </div>
              )}
              {!parseCoords(casoSel.ubicacion) && (
                <div className="detalle-sin-ubicacion">⚠️ Este caso no tiene ubicación registrada</div>
              )}
            </div>
          )}

          <div className="mapa-contador">
            <span className="mc-num">{casosConCoords.length}</span>
            <span className="mc-label">en mapa</span>
          </div>

          {geoState !== "ok" && geoState !== "requesting" && (
            <div className="mapa-geo-banner">
              <span>📍 Sin tu ubicación real</span>
              <button onClick={pedirUbicacion}>Activar ahora</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}