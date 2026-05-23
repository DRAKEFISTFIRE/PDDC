import React, { useState } from "react";
import NavbarCiudadano from "../menu-componenteCiudadano/NavbarCiudadano.jsx";
import "./comprobar.css";
import { useLanguage } from "../language/language.js";

function JustificarCompra() {
  const { t } = useLanguage("comprobarCompra"); // ✅ traducir todo

  const [compraId, setCompraId] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [qr, setQr] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (compraId.trim() === "") return;

    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const userId = storedUser?._id;

      const response = await fetch("http://localhost:5000/api/tienda/justificar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_codigo: compraId, id_usuario: userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMensaje(`${t("error")}: ${data.message}`);
        setQr(null);
      } else {
        setMensaje("Comprovación de compra hecha correctamente");
        setQr(data.qr);
      }
    } catch (error) {
      console.error(error);
      setMensaje(t("errorGenerico"));
      setQr(null);
    }
  };

  return (
    <div className="justificar-bg">
      <NavbarCiudadano />

    <div className="justificar-container">
  <div className="justificar-form-container">
    <h1 className="justificar-title">{t("titulo")}</h1>
    <p className="justificar-subtitle">{t("subtitulo")}</p>

    <form className="justificar-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={compraId}
        onChange={(e) => setCompraId(e.target.value)}
        placeholder={t("placeholderCodigo")}
        className="justificar-input"
      />
      <button type="submit" className="justificar-btn">
        {t("botonJustificar")}
      </button>
    </form>

    {mensaje && <p className={`justificar-mensaje ${!qr ? "error" : ""}`}>{mensaje}</p>}

    {qr && (
      <div className="justificar-qr">
        <h3>{t("tituloQr")}</h3>
        <img src={qr} alt={t("altQr")} />
      </div>
    )}
  </div>

  <div className="justificar-image">
    <img src="/images/comprovarImage.png" alt="Imagen lateral" />
  </div>
</div>
</div>
  );
}

export default JustificarCompra;
