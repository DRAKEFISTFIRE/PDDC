import { useState, useEffect } from "react";

// JSON de enviar caso
import esEnviarCaso from "./es/enviarCaso.json";
import caEnviarCaso from "./ca/enviarCaso.json";
import enEnviarCaso from "./en/enviarCaso.json";

// JSON de home ciudadano
import esHomeCiudadano from "./es/homeCiudadano.json";
import caHomeCiudadano from "./ca/homeCiudadano.json";
import enHomeCiudadano from "./en/homeCiudadano.json";

// JSON de botiga (opcional)
import esBotiga from "./es/Botiga.json";
import caBotiga from "./ca/Botiga.json";
import enBotiga from "./en/Botiga.json";

// JSON de ComprovarCompra
import esComprovarC from "./es/ComprobarC.json";
import caComprovarC from "./ca/ComprobarC.json";
import enComprovarC from "./en/ComprobarC.json";

const languages = {
  es: {
    homeCiudadano: esHomeCiudadano,
    enviarCaso: esEnviarCaso,
    botiga: esBotiga,
    comprobarCompra: esComprovarC
  },
  ca: {
    homeCiudadano: caHomeCiudadano,
    enviarCaso: caEnviarCaso,
    botiga: caBotiga,
    comprobarCompra: caComprovarC
  },
  en: {
    homeCiudadano: enHomeCiudadano,
    enviarCaso: enEnviarCaso,
    botiga: enBotiga,
    comprobarCompra: enComprovarC
  }
};

export function useLanguage(section) {
  const [language, setLanguage] = useState(localStorage.getItem("language") || "es");

  useEffect(() => {
    const updateLanguage = () => {
      setLanguage(localStorage.getItem("language") || "es");
    };
    window.addEventListener("languageChanged", updateLanguage);
    window.addEventListener("storage", updateLanguage);
    return () => {
      window.removeEventListener("languageChanged", updateLanguage);
      window.removeEventListener("storage", updateLanguage);
    };
  }, []);

  const t = (key) =>
    languages?.[language]?.[section]?.[key] ||
    languages.es?.[section]?.[key] ||
    key;

  return { t };
}
