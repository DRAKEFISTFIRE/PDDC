import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./menu1.css";
const catalanFlag = "/images/catalan.png";
const esFlag = "/images/es.png";
const enFlag = "/images/eng.png";

const idiomas = [
  { code: "ca", flag: catalanFlag },
  { code: "es", flag: esFlag },
  { code: "en", flag: enFlag },
];

const idiomaLabels = {
  es: { ca: "Catalán", es: "Español", en: "Inglés" },
  ca: { ca: "Català", es: "Castellà", en: "Anglès" },
  en: { ca: "Catalan", es: "Spanish", en: "English" },
};

function NavbarPolicia() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [gestionsMenuOpen, setGestionsMenuOpen] = useState(false);
  const [gestions2MenuOpen, setGestions2MenuOpen] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);

  const [language, setLanguage] = useState(() => {
    const stored = localStorage.getItem("language");
    return stored && idiomas.some(i => i.code === stored) ? stored : "es";
  });

  const userMenuRef = useRef(null);
  const languageMenuRef = useRef(null);
  const gestionsMenuRef = useRef(null);
  const gestions2MenuRef = useRef(null);

 const handleLanguageChange = (code) => {
  setLanguage(code);
  localStorage.setItem("language", code);

  // 🔥 AVISA A TODA LA APP
  window.dispatchEvent(new Event("languageChanged"));

  setLanguageMenuOpen(false);
};

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUsuario(JSON.parse(storedUser));
      } catch (err) {
        console.error("Error parseando usuario:", err);
      }
    }
  }, []);


  // Escucha actualizaciones desde cualquier parte de la app
useEffect(() => {
  const actualizarUsuario = () => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try { setUsuario(JSON.parse(storedUser)); }
      catch (err) { console.error(err); }
    }
  };
  window.addEventListener("usuarioActualizado", actualizarUsuario);
  return () => window.removeEventListener("usuarioActualizado", actualizarUsuario);
}, []);

// Consulta la BD cada vez que el navbar se monta (al navegar entre páginas)
useEffect(() => {
  const storedToken = localStorage.getItem("token");
  if (!storedToken) return;

  fetch("http://localhost:5000/api/policia/me", {
    headers: { Authorization: "Bearer " + storedToken }
  })
    .then(res => res.ok ? res.json() : null)
    .then(data => {
      if (!data) return;
      const user = data.policia || data.usuario || data.user || data;
      localStorage.setItem("user", JSON.stringify(user));
      setUsuario(user);
    })
    .catch(err => console.error("Error actualizando navbar:", err));
}, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
      if (languageMenuRef.current && !languageMenuRef.current.contains(e.target)) setLanguageMenuOpen(false);
      if (gestionsMenuRef.current && !gestionsMenuRef.current.contains(e.target)) setGestionsMenuOpen(false);
      if (gestions2MenuRef.current && ! gestionsMenuRef.current.contains(e.target)) setGestions2MenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUsuario(null);
    setToken(null);
    navigate("/");
  };

  const handleNavigate = (path) => {
    navigate(path);
    setMenuOpen(false);
    setUserMenuOpen(false);
    setLanguageMenuOpen(false);
    setGestionsMenuOpen(false);
    setGestions2MenuOpen(false);
  };

  const currentLang = idiomas.find(i => i.code === language) || idiomas[0];

  return (
    <nav className="navbar">
      <div className="nav-left" onClick={() => handleNavigate("/")}>
        <img src="/images/logoPDDC.png" alt="Logo" className="nav-logo-img" />
        <span className="nav-title">
          {language === "es" ? "Portal Policia" : language === "ca" ? "Portal Policial" : "Police Portal"}
        </span>
      </div>

      <ul className={`nav-menu ${menuOpen ? "open" : ""}`}>
        <li onClick={() => handleNavigate("/menu-policia")}>
          {language === "es" ? "Inicio" : language === "ca" ? "Inici" : "Home"}
        </li>

  

        <li onClick={() => handleNavigate("/policias/MapadeNiveles")}>
          {language === "es" ? "Formación Policial" : language === "ca" ? "Formació Policial" : "Police Education"}
        </li>

              {/* Gestions Policials dropdown */}
        <li className="shop-dropdown" ref={gestionsMenuRef}>
          <div className="shop-selected" onClick={() => setGestions2MenuOpen(!gestions2MenuOpen)}>
            {language === "es" ? "Herramientas Policiales" : language === "ca" ? "Eines Policials" : "Police Machine"} 
            <span className={`arrow ${gestions2MenuOpen ? "open" : ""}`}>▼</span>
          </div>
          {gestions2MenuOpen && (
            <ul className="shop-menu">
              <li onClick={() => handleNavigate("/policias/buscar-casos")}>
                {language === "es" ? "Busqueda de casos" : language === "ca" ? "Cerca de casos" : "Searcher cases"}
              </li>
            </ul>
          )}
        </li>

              {/* Gestions Policials dropdown */}
        <li className="shop-dropdown" ref={gestionsMenuRef}>
          <div className="shop-selected" onClick={() => setGestionsMenuOpen(!gestionsMenuOpen)}>
            {language === "es" ? "Gestión Policial" : language === "ca" ? "Gestions Policials" : "Police Admin"} 
            <span className={`arrow ${gestionsMenuOpen ? "open" : ""}`}>▼</span>
          </div>
          {gestionsMenuOpen && (
            <ul className="shop-menu">
              <li onClick={() => handleNavigate("/policias/gestion-casos")}>
                {language === "es" ? "Gestión de casos" : language === "ca" ? "Gestió de casos" : "Case Management"}
              </li>
              <li onClick={() => handleNavigate("/policias/gestion-ciudadanos")}>
                {language === "es" ? "Gestión de ciudadanos" : language === "ca" ? "Gestió de ciutadans" : "Citizen Management"}
              </li>
              <li onClick={() => handleNavigate("/policias/gestion-tramites")}>
                {language === "es" ? "Gestión de trámites" : language === "ca" ? "Gestió de tràmits" : "Document Management"}
              </li>
            </ul>
          )}
        </li>
 

        {/* Language selector */}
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

      <div className="nav-right">
        {usuario ? (
          <div className={`user-dropdown ${userMenuOpen ? "open" : ""}`} ref={userMenuRef}>
            <div className="user-info" onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div className="user-level-circle">
                {usuario?.nivel ?? 1}
              </div>
              <img
                src={usuario?.fotoPerfil ? `http://localhost:5000${usuario.fotoPerfil}` : "/images/default-profile.png"}
                alt="Perfil"
                className="user-avatar"
              />
              <span className="user-name">{usuario.name || usuario.nombre} · #{usuario.badge}</span>
              <span className={`arrow ${userMenuOpen ? "open" : ""}`}>▼</span>
            </div>
            <ul className="user-menu">
              <li onClick={() => handleNavigate("/policias/perfil-policia")}>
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

export default NavbarPolicia;
