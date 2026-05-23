import { useState, useEffect } from "react";

// JSON de home policias
import esMenuPolicia from "./es/Home.json";
import caMenuPolicia from "./ca/Home.json";
import enMenuPolicia from "./en/Home.json";

const languages = {
  es: { MenuPolicia: esMenuPolicia },
  ca: { MenuPolicia: caMenuPolicia },
  en: { MenuPolicia: enMenuPolicia },
};

export function useLanguage(section) {
  const [language, setLanguage] = useState(localStorage.getItem("language") || "es");

  useEffect(() => {
    // Cada vez que se dispare este evento, actualizamos el idioma
    const handleLanguageChange = () => {
      setLanguage(localStorage.getItem("language") || "es");
    };

    window.addEventListener("languageChanged", handleLanguageChange);

    return () => {
      window.removeEventListener("languageChanged", handleLanguageChange);
    };
  }, []);

  const t = (key) =>
    languages[language]?.[section]?.[key] || languages.es?.[section]?.[key] || key;

  return { t, language };
}
