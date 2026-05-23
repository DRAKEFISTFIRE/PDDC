import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./menu2.css";

// Definimos los idiomas y sus banderas
const idiomas = [
  { code: "ca", flag: "images/catalan.png" },
  { code: "es", flag: "images/es.png" },
  { code: "en", flag: "images/eng.png" },
];

// Traducciones del nombre de cada idioma según idioma seleccionado
const idiomaLabels = {
  es: { ca: "Catalán", es: "Español", en: "Inglés" },
  ca: { ca: "Català", es: "Castellà", en: "Anglès" },
  en: { ca: "Catalan", es: "Spanish", en: "English" },
};

function NavbarCiudadano() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false); // ✅ Estat Botiga
  const [usuario, setUsuario] = useState(null);

  // Inicialización segura de idioma con fallback
  const [language, setLanguage] = useState(() => {
    const stored = localStorage.getItem("language");
    return stored && idiomas.some(i => i.code === stored) ? stored : "es";
  });

  // Refs
  const userMenuRef = useRef(null);
  const languageMenuRef = useRef(null);
  const shopMenuRef = useRef(null); // ✅ Ref Botiga

const handleLanguageChange = (code) => {
  setLanguage(code); // actualiza local para el navbar
  localStorage.setItem("language", code); // guarda persistente
  setLanguageMenuOpen(false);
  window.dispatchEvent(new Event("languageChanged")); // dispara actualización global
};

  // Cargar usuario
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;

    const userId = JSON.parse(storedUser)?._id;
    if (!userId) return;

    const fetchUsuario = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/ciudadano/${userId}`);
        setUsuario(res.data);
        localStorage.setItem("user", JSON.stringify(res.data));
      } catch (err) {
        console.error("Error al cargar usuario:", err);
      }
    };

    fetchUsuario();
  }, []);

  // Cerrar dropdowns al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setUserMenuOpen(false);
      if (languageMenuRef.current && !languageMenuRef.current.contains(event.target)) setLanguageMenuOpen(false);
      if (shopMenuRef.current && !shopMenuRef.current.contains(event.target)) setShopMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUsuario(null);
    navigate("/");
  };

  const handleNavigate = (path) => {
    navigate(path);
    setMenuOpen(false);
    setUserMenuOpen(false);
    setLanguageMenuOpen(false);
    setShopMenuOpen(false); // ✅ tanca la botiga al navegar
  };

  const currentLang = idiomas.find(i => i.code === language) || idiomas[0];

  return (
    <nav className="navbar">
      <div className="nav-left" onClick={() => handleNavigate("/")}>
        <img src="/images/logoPDDC.png" alt="Logo Portal" className="nav-logo-img" />
        <span className="nav-title">
          {language === "es" ? "Portal Ciudadano" : language === "ca" ? "Portal Ciutadà" : "Citizen Portal"}
        </span>
      </div>

      {/* Menú central */}
      <ul className={`nav-menu ${menuOpen ? "open" : ""}`}>
        <li onClick={() => handleNavigate("/menu-ciudadano")}>
          {language === "es" ? "Inicio" : language === "ca" ? "Inici" : "Home"}
        </li>
        <li onClick={() => handleNavigate("/enviarCasos")}>
          {language === "es" ? "Enviar casos" : language === "ca" ? "Enviar casos" : "Submit Cases"}
        </li>
        <li onClick={() => handleNavigate("/tramites")}>
          {language === "es" ? "Trámites" : language === "ca" ? "Tràmits" : "Procedures"}
        </li>
        <li onClick={() => handleNavigate("/contacto")}>
          {language === "es" ? "Contacto" : language === "ca" ? "Contacte" : "Contact"}
        </li>
        {/*opcions de la botiga*/}
      <li className="shop-dropdown" ref={shopMenuRef}>
        <div className="shop-selected" onClick={() => setShopMenuOpen(!shopMenuOpen)}>
          {language === "es" ? "Tienda" : language === "ca" ? "Botiga" : "Shop"}
          <span className={`arrow ${shopMenuOpen ? "open" : ""}`}>▼</span>
        </div>

        {shopMenuOpen && (
          <ul className="shop-menu">
            <li onClick={() => handleNavigate("/botiga-online")}>
              {language === "es" ? "Tienda online" : language === "ca" ? "Botiga online" : "Online shop"}
            </li>
            <li onClick={() => handleNavigate("/justificar-compra")}>
              {language === "es" ? "Justificar compra" : language === "ca" ? "Justificar compra" : "Justify purchase"}
            </li>
          </ul>
        )}
      </li>


        {/* Dropdown idioma */}
        <li className="language-dropdown" ref={languageMenuRef}>
          <div className="language-selected" onClick={() => setLanguageMenuOpen(!languageMenuOpen)}>
            <img src={currentLang.flag} alt={currentLang.code} className="lang-flag" />
            <span>{idiomaLabels[language]?.[currentLang.code] || "Idioma"}</span>
            <span className={`arrow ${languageMenuOpen ? "open" : ""}`}>▼</span>
          </div>
          {languageMenuOpen && (
            <ul className="language-menu">
              {idiomas.map((i) => (
                <li key={i.code} onClick={() => handleLanguageChange(i.code)}>
                  <img src={i.flag} alt={i.code} className="lang-flag" />
                  <span>{idiomaLabels[language]?.[i.code] || i.code}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      </ul>

      {/* Menu derecho */}
      <div className="nav-right">
{usuario ? (
  <div className={`user-dropdown ${userMenuOpen ? "open" : ""}`} ref={userMenuRef}>
    <div className="user-info" onClick={() => setUserMenuOpen(!userMenuOpen)}>
      {/* Nivel en círculo */}
      <div className="user-level-circle">
        {usuario.nivel || 1}
      </div>

      <img
        src={usuario?.fotoPerfil ? `http://localhost:5000${usuario.fotoPerfil}` : "/images/default-profile.png"}
        alt="Perfil"
        className="user-avatar"
      />
      <span className="user-name">{`${usuario.nombre || ""} ${usuario.apellido || ""}`}</span>
      <span className={`arrow ${userMenuOpen ? "open" : ""}`}>▼</span>
    </div>
    <ul className="user-menu">
      <li onClick={() => handleNavigate("/perfil-ciudadano")}>
        {language === "es" ? "Perfil" : language === "ca" ? "Perfil" : "Profile"}
      </li>
      <li onClick={handleLogout}>
        {language === "es" ? "Cerrar sesión" : language === "ca" ? "Tancar sessió" : "Logout"}
      </li>
    </ul>
  </div>
) : (
  <button className="btn-police" onClick={() => handleNavigate("/")}>
    {language === "es" ? "Iniciar sesión" : language === "ca" ? "Inicia sessió" : "Login"}
  </button>
)}



        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
    </nav>
  );
}

export default NavbarCiudadano;
