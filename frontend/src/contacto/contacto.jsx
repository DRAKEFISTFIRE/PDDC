import React, { useState, useEffect } from "react";
import NavbarCiudadano from "../menu-componenteCiudadano/NavbarCiudadano.jsx";
import "./contacto.css";

const translations = {
  es: {
    titulo: "Formulario de Contacto",
    dni: "DNI",
    telefono: "Teléfono",
    correo: "Correo electrónico",
    tipoContacto: "Tipo de contacto",
    ayuda: "Ayuda",
    quejas: "Quejas",
    erroresWeb: "Errores Web",
    mensaje: "Mensaje",
    placeholderMensaje: "Escribe tu mensaje...",
    enviar: "Enviar",
    alertaExito: "Formulario enviado correctamente",
    alertaError: "Error enviando formulario",
  },
  ca: {
    titulo: "Formulari de Contacte",
    dni: "DNI",
    telefono: "Telèfon",
    correo: "Correu electrònic",
    tipoContacto: "Tipus de contacte",
    ayuda: "Ajuda",
    quejas: "Queixes",
    erroresWeb: "Errors Web",
    mensaje: "Missatge",
    placeholderMensaje: "Escriu el teu missatge...",
    enviar: "Enviar",
    alertaExito: "Formulari enviat correctament",
    alertaError: "Error en enviar el formulari",
  },
  en: {
    titulo: "Contact Form",
    dni: "DNI",
    telefono: "Phone",
    correo: "Email",
    tipoContacto: "Contact type",
    ayuda: "Help",
    quejas: "Complaints",
    erroresWeb: "Web Errors",
    mensaje: "Message",
    placeholderMensaje: "Write your message...",
    enviar: "Send",
    alertaExito: "Form submitted successfully",
    alertaError: "Error sending form",
  }
};

function EnviarContacto() {
  const [form, setForm] = useState({
    dni: "",
    telefono: "",
    correo: "",
    tipo: "Ayuda",
    mensaje: ""
  });

  const [language, setLanguage] = useState(localStorage.getItem("language") || "es");

  // Detectar cambios en el idioma
  useEffect(() => {
    const handleLanguageChange = () => {
      setLanguage(localStorage.getItem("language") || "es");
    };
    window.addEventListener("storage", handleLanguageChange);
    window.addEventListener("languageChanged", handleLanguageChange);
    return () => {
      window.removeEventListener("storage", handleLanguageChange);
      window.removeEventListener("languageChanged", handleLanguageChange);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const enviarContacto = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert(translations[language].alertaExito);
        setForm({
          dni: "",
          telefono: "",
          correo: "",
          tipo: "Ayuda",
          mensaje: ""
        });
      } else {
        alert(translations[language].alertaError + ": " + data.message);
      }
    } catch (err) {
      console.error("Error enviando formulario:", err);
      alert(translations[language].alertaError);
    }
  };

  return (
    <div className="home-policia2">
      <NavbarCiudadano />
      <div className="form-container2">
        <h2 className="form-title2">{translations[language].titulo}</h2>

        <form className="form-caso2" onSubmit={enviarContacto}>
          <label>{translations[language].dni}</label>
          <input type="text" name="dni" value={form.dni} onChange={handleChange} required />

          <label>{translations[language].telefono}</label>
          <input type="tel" name="telefono" value={form.telefono} onChange={handleChange} />

          <label>{translations[language].correo}</label>
          <input type="email" name="correo" value={form.correo} onChange={handleChange} required />

          <label>{translations[language].tipoContacto}</label>
          <select name="tipo" value={form.tipo} onChange={handleChange}>
            <option>{translations[language].ayuda}</option>
            <option>{translations[language].quejas}</option>
            <option>{translations[language].erroresWeb}</option>
          </select>

          <label>{translations[language].mensaje}</label>
          <textarea
            name="mensaje"
            rows="4"
            value={form.mensaje}
            onChange={handleChange}
            placeholder={translations[language].placeholderMensaje}
            required
          />

          <button type="submit" className="btn-contacto">{translations[language].enviar}</button>
        </form>
      </div>
         <div className="imagen-lateral2">
        <img
          src="images/section1.png"
          alt="Seguridad ciudadana"
          className="imagen-fondo2"
        />
      </div>
    </div>
    
  );
}

export default EnviarContacto;
