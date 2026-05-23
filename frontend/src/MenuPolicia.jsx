import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NavbarPolicia from "./menu-componentePolicia/NavbarPolicia.jsx";
import "./css/menu1.css";

function MenuPolicia() {
  const navigate = useNavigate();

  // 🔁 Redirección automática al entrar a la página
  useEffect(() => {
    navigate("/policias/Home");
  }, [navigate]);

  return (
    <div className="home-policia">
      <NavbarPolicia />

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <h1>
            Bienvenido al <span className="hero-highlight">Portal Ciudadano</span>
          </h1>
          <p>
            Gestiona tus trámites, reportes y documentos de forma rápida, segura y digital.
          </p>

          <div className="hero-buttons">
            <button className="btn" onClick={() => navigate("/tramites")}>
              Iniciar Trámite
            </button>
            <button className="btn-police" onClick={() => navigate("/reportes")}>
              Reportar Incidencia
            </button>
          </div>
        </div>
      </section>

      {/* SECCIÓN OPCIONES */}
      <section className="options-grid">
        <div className="option-card">
          <h3>📜 Documentación</h3>
          <p>Solicita certificados y documentos oficiales sin salir de casa.</p>
        </div>
        <div className="option-card">
          <h3>🚨 Seguridad Ciudadana</h3>
          <p>Consulta alertas, reportes y noticias de seguridad local.</p>
        </div>
        <div className="option-card">
          <h3>📞 Contacto</h3>
          <p>Contacta con tu comisaría más cercana o haz consultas online.</p>
        </div>
      </section>

      <footer className="footer">
        © 2025 Portal Ciudadano | Policía Local
      </footer>
    </div>
  );
}

export default MenuPolicia;
