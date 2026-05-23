import React, { useState, useEffect } from "react";
import NavbarCiudadano from "../menu-componenteCiudadano/NavbarCiudadano.jsx";
import axios from "axios";
import "./botiga.css";
import { useLanguage } from "../language/language.js";

function BotigaOnline() {
  const { t } = useLanguage("botiga"); // traducciones UI

  const [productos, setProductos] = useState([]);
  const [filtro, setFiltro] = useState({ categoria: "", busqueda: "" });
  const [usuario, setUsuario] = useState(null);
  const [productoComprado, setProductoComprado] = useState(null);
  const [qrCompra, setQrCompra] = useState(null);
  const [qrEscaneado, setQrEscaneado] = useState(false);

  useEffect(() => {
    axios.get("http://localhost:5000/api/tienda")
      .then(res => setProductos(Array.isArray(res.data) ? res.data : []))
      .catch(err => console.error("Error productos:", err));

    axios.get("http://localhost:5000/api/tienda/usuario")
      .then(res => setUsuario(res.data))
      .catch(err => console.error("Error usuario:", err));
  }, []);

  // Compra de producto
  const comprarProducto = async (prod) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/tienda/comprar",
        { id_codigo: prod.id_codigo }
      );

      setUsuario({ ...usuario, puntos: res.data.puntosRestantes });
      setQrCompra(res.data.qr);
      setProductoComprado(prod);
      setQrEscaneado(false);

    } catch (err) {
      alert(err.response?.data?.message || t("errorComprar"));
    }
  };

  const qrEscaneadoHandler = () => {
    setQrCompra(null);
    setQrEscaneado(true);
  };

  const productosFiltrados = productos.filter(prod => {
    const enCategoria = filtro.categoria ? prod.tipo === filtro.categoria : true;
    const enBusqueda = prod.titulo?.toLowerCase().includes(filtro.busqueda.toLowerCase());
    return enCategoria && enBusqueda;
  });

return (
  <div className="tienda-bg">

    <NavbarCiudadano />

    {/* ===== Banner principal ===== */}
    <div className="home-container2">
      <div className="home-banner2">
        <img
          src="/images/bannerHome.jpg"
          alt="Banner Home"
          className="banner-img2"
        />
        <div className="banner-text2">
            <h1>{t("bannerTitulo")}</h1>
            <p>{t("bannerDescripcion")}</p>
        </div>
      </div>

      {/* ===== Usuario – Monedas grandes ===== */}
      {usuario && (
        <div className="usuario-puntos" style={{ marginTop: "20px", fontSize: "2rem" }}>
          <img src="/images/pddcCoins.png" alt="Puntos" style={{ width: "80px", height: "80px" }} />
          <span>{usuario.puntos}</span>
        </div>
      )}

      {/* ===== Filtros ===== */}
      <div className="filtros-container" style={{ marginTop: "50px" }}>
        <input
          type="text"
          placeholder={t("buscarPlaceholder")}
          value={filtro.busqueda}
          onChange={e => setFiltro({ ...filtro, busqueda: e.target.value })}
        />
        <select
          value={filtro.categoria}
          onChange={e => setFiltro({ ...filtro, categoria: e.target.value })}
        >
          <option value="">{t("todasCategorias")}</option>
          {Object.entries(t("categorias")).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {/* ===== Productos ===== */}
      <div className="tienda-layout">
        {productosFiltrados.map(prod => (
          <div key={prod.id_codigo} className="product-card">
            <img
              src={prod.fotoProducto ? `http://localhost:5000/${prod.fotoProducto}` : "/images/default-product.png"}
              alt={prod.titulo}
              className="product-image"
            />

            {/* QR activo */}
            {productoComprado?.id_codigo === prod.id_codigo && qrCompra && !qrEscaneado && (
              <div className="qr-container">
                <h3>{t("compraExitosa").replace("{titulo}", prod.titulo)}</h3>
                <img src={qrCompra} alt={`QR de ${prod.titulo}`} />
                <button onClick={qrEscaneadoHandler} style={{ marginTop: "10px" }}>
                  {t("confirmarEscaneo")}
                </button>
              </div>
            )}

            {/* Mensaje tras escaneo */}
            {productoComprado?.id_codigo === prod.id_codigo && qrEscaneado && (
              <div className="qr-container">
                <p>
                  {t("mensajeTrasEscaneo")
                    .replace("{titulo}", prod.titulo)
                    .replace("{codigo}", prod.id_codigo)}
                </p>
                <a
                  href={`http://localhost:3000/justificar-compra`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("irAConfirmar")}
                </a>
              </div>
            )}

            <div className="product-name">{prod.titulo}</div>
            <div className="product-price">{prod.precio} {t("puntos")}</div>
            <button className="btn-comprar" onClick={() => comprarProducto(prod)}>
              {t("comprarBtn")}
            </button>
          </div>
        ))}
      </div>

      {/* ===== Margen azul debajo de todo ===== */}
      <div style={{ height: "120px", backgroundColor: "#0a1a40", marginTop: "40px" }}></div>
    </div>
  </div>
);

}

export default BotigaOnline;
