import React, { useState, useEffect } from "react";
import "./cookies.css";

function CookiesManager() {
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  // Mostrar banner solo si no hay preferencias guardadas
  useEffect(() => {
    const savedPrefs = localStorage.getItem("cookiePreferences");
    if (!savedPrefs) {
      setShowBanner(true);
    } else {
      setPreferences(JSON.parse(savedPrefs));
    }
  }, []);

  const handleAcceptAll = () => {
    const allPrefs = { necessary: true, analytics: true, marketing: true };
    localStorage.setItem("cookiePreferences", JSON.stringify(allPrefs));
    setPreferences(allPrefs);
    setShowBanner(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem("cookiePreferences", JSON.stringify(preferences));
    setShowBanner(false);
    setShowPreferences(false);
  };

  const togglePreference = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!showBanner) return null;

  return (
    <div className={`cookies-manager ${showBanner ? "show" : ""}`}>
      {!showPreferences ? (
        <div className="banner-content">
          <p>
            🍪 Este sitio web utiliza cookies para mejorar tu experiencia.
            Puedes aceptar todas o configurar tus preferencias.
          </p>
          <div className="banner-buttons">
            <button className="btn" onClick={handleAcceptAll}>
              Aceptar todo
            </button>
            <button className="btn-police" onClick={() => setShowPreferences(true)}>
              Configurar
            </button>
          </div>
        </div>
      ) : (
        <div className="preferences-content">
          <h3>Preferencias de cookies</h3>
          <div className="preference-option">
            <label>
              <input type="checkbox" checked disabled />
              Necesarias (siempre activas)
            </label>
          </div>
          <div className="preference-option">
            <label>
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={() => togglePreference("analytics")}
              />
                Analíticas
            </label>
          </div>
          <div className="preference-option">
            <label>
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={() => togglePreference("marketing")}
              />
              Marketing
            </label>
          </div>
          <div className="preferences-buttons">
            <button className="btn" onClick={handleSavePreferences}>
              Guardar preferencias
            </button>
            <button className="btn-police" onClick={() => setShowPreferences(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CookiesManager;
