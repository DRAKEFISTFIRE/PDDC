import React, { useState, useEffect } from "react";
import NavbarCiudadano from "../menu-componenteCiudadano/NavbarCiudadano.jsx";
import axios from "axios";
import "./tramites.css";

const translations = {
  es: {
    tramitesDisponibles: "Trámites disponibles",
    clicAbrirFormulario: "Haz clic para abrir el formulario",
    guardarTramite: "Guardar trámite",
    cargando: "Cargando...",
    tramiteGuardado: "Trámite guardado!",
    errorGuardarTramite: "Error al guardar el trámite",
    naixement: "Formulario de Nacimiento",
    dni: "Trámite DNI",
    empadronament: "Empadronamiento",
    canviDomicili: "Cambio de domicilio",
    certificatPenals: "Certificado de Penales",
    denunciasEnviadas: "Enviar Denuncia",
  },
  ca: {
    tramitesDisponibles: "Tràmits disponibles",
    clicAbrirFormulario: "Fes clic per obrir el formulari",
    guardarTramite: "Desa tràmit",
    cargando: "Carregant...",
    tramiteGuardado: "Tràmit desat!",
    errorGuardarTramite: "Error en desar el tràmit",
    naixement: "Formulari de Naixement",
    dni: "Tràmit DNI",
    empadronament: "Empadronament",
    canviDomicili: "Canvi de domicili",
    certificatPenals: "Certificat de Penals",
    denunciasEnviadas: "Enviar denúncia",
  },
  en: {
    tramitesDisponibles: "Available procedures",
    clicAbrirFormulario: "Click to open the form",
    guardarTramite: "Save procedure",
    cargando: "Loading...",
    tramiteGuardado: "Procedure saved!",
    errorGuardarTramite: "Error saving procedure",
    naixement: "Birth Form",
    dni: "DNI Procedure",
    empadronament: "Registration",
    canviDomicili: "Change of Address",
    certificatPenals: "Criminal Record Certificate",
    denunciasEnviadas: "Send Complaint",
  }
};
const fieldTranslations = {
  es: {
    nomFill: "Nombre del hijo",
    cognomsFill: "Apellidos del hijo",
    dataNaixement: "Fecha de nacimiento",
    llocNaixement: "Lugar de nacimiento",
    sexe: "Sexo",
    nomPare: "Nombre del padre",
    nomMare: "Nombre de la madre",
    hospital: "Hospital",
    observacions: "Observaciones",
    tipusTramit: "Tipo de trámite",
    motiu: "Motivo",
    citaPrevia: "Cita previa",
    oficina: "Oficina",
    dataCita: "Fecha de cita",
    adreca: "Dirección",
    municipi: "Municipio",
    codiPostal: "Código postal",
    tipusHabitatge: "Tipo de vivienda",
    dataAlta: "Fecha de alta",
    personesEmpadronades: "Personas empadronadas",
    adrecaAntiga: "Dirección antigua",
    adrecaNova: "Dirección nueva",
    dataCanvi: "Fecha de cambio",
    organismeSollicitant: "Organismo solicitante",
    dataSol·licitud: "Fecha de solicitud",
    nombreDenunciante: "Nombre denunciante",
    dniDenunciante: "DNI denunciante",
    nombreDenunciado: "Nombre denunciado",
    dniDenunciado: "DNI denunciado",
    tipo: "Tipo",
    descripcion: "Descripción",
    fecha: "Fecha",
    estado: "Estado",
    destinatario: "Destinatario",
    casoRelacionado: "Caso relacionado"
  },
  ca: {
    nomFill: "Nom del fill",
    cognomsFill: "Cognoms del fill",
    dataNaixement: "Data de naixement",
    llocNaixement: "Lloc de naixement",
    sexe: "Sexe",
    nomPare: "Nom del pare",
    nomMare: "Nom de la mare",
    hospital: "Hospital",
    observacions: "Observacions",
    tipusTramit: "Tipus de tràmit",
    motiu: "Motiu",
    citaPrevia: "Cita prèvia",
    oficina: "Oficina",
    dataCita: "Data de cita",
    adreca: "Adreça",
    municipi: "Municipi",
    codiPostal: "Codi postal",
    tipusHabitatge: "Tipus d'habitatge",
    dataAlta: "Data d'alta",
    personesEmpadronades: "Persones empadronades",
    adrecaAntiga: "Adreça antiga",
    adrecaNova: "Adreça nova",
    dataCanvi: "Data de canvi",
    organismeSollicitant: "Organisme sol·licitant",
    dataSol·licitud: "Data de sol·licitud",
    nombreDenunciante: "Nom denunciant",
    dniDenunciante: "DNI denunciant",
    nombreDenunciado: "Nom denunciat",
    dniDenunciado: "DNI denunciat",
    tipo: "Tipus",
    descripcion: "Descripció",
    fecha: "Data",
    estado: "Estat",
    destinatario: "Destinatari",
    casoRelacionado: "Cas relacionat"
  },
  en: {
    nomFill: "Child's name",
    cognomsFill: "Child's surname",
    dataNaixement: "Birth date",
    llocNaixement: "Place of birth",
    sexe: "Gender",
    nomPare: "Father's name",
    nomMare: "Mother's name",
    hospital: "Hospital",
    observacions: "Observations",
    tipusTramit: "Procedure type",
    motiu: "Reason",
    citaPrevia: "Appointment",
    oficina: "Office",
    dataCita: "Appointment date",
    adreca: "Address",
    municipi: "Municipality",
    codiPostal: "Postal code",
    tipusHabitatge: "Housing type",
    dataAlta: "Registration date",
    personesEmpadronades: "People registered",
    adrecaAntiga: "Old address",
    adrecaNova: "New address",
    dataCanvi: "Change date",
    organismeSollicitant: "Requesting authority",
    dataSol·licitud: "Request date",
    nombreDenunciante: "Complainant name",
    dniDenunciante: "Complainant ID",
    nombreDenunciado: "Accused name",
    dniDenunciado: "Accused ID",
    tipo: "Type",
    descripcion: "Description",
    fecha: "Date",
    estado: "Status",
    destinatario: "Recipient",
    casoRelacionado: "Related case"
  }
};



function Tramites() {
  const [usuario, setUsuario] = useState(null);
  const [selectedTramite, setSelectedTramite] = useState(null);
  const [language, setLanguage] = useState(localStorage.getItem("language") || "es");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;

    const userId = JSON.parse(storedUser)._id;

    const fetchUsuario = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/ciudadano/${userId}`);
        const userData = res.data;

        if (!userData.FormularisTramit) {
          userData.FormularisTramit = {
            naixement: [{}],
            dni: [{}],
            empadronament: [{}],
            canviDomicili: [{}],
            certificatPenals: [{}],
            denunciasEnviadas: [{}],
          };
        }

        setUsuario(userData);
      } catch (err) {
        console.error("Error al cargar usuario:", err);
      }
    };

    fetchUsuario();
  }, []);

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

  if (!usuario) return <p>{translations[language].cargando}</p>;

const tramites = [
  {
    key: "naixement",
    label: translations[language].naixement,
    image: "/images/naixement.png",
  },
  {
    key: "dni",
    label: translations[language].dni,
    image: "/images/dni.png",
  },
  {
    key: "empadronament",
    label: translations[language].empadronament,
    image: "/images/empadronament.png",
  },
  {
    key: "canviDomicili",
    label: translations[language].canviDomicili,
    image: "/images/domicili.png",
  },
  {
    key: "certificatPenals",
    label: translations[language].certificatPenals,
    image: "/images/penals.png",
  },
  {
    key: "denunciasEnviadas",
    label: translations[language].denunciasEnviadas,
    image: "/images/denuncia.png",
  },
];

  const handleTramiteSelect = (key) => setSelectedTramite(key);

  const handleTramiteChange = (e) => {
    const { name, value } = e.target;
    setUsuario(prev => {
      const currentArray = prev.FormularisTramit[selectedTramite] || [{}];
      return {
        ...prev,
        FormularisTramit: {
          ...prev.FormularisTramit,
          [selectedTramite]: [{ ...currentArray[0], [name]: value }]
        }
      };
    });
  };

  const handleTramiteSubmit = async (e) => {
    e.preventDefault();
    try {
      const formArray = usuario.FormularisTramit[selectedTramite];
      const datosTramite = formArray[0];

      const res = await axios.put(
        `http://localhost:5000/api/ciudadano/${usuario._id}/tramite`,
        { tipoTramite: selectedTramite, datosTramite }
      );

      alert(translations[language].tramiteGuardado);
      setUsuario(res.data.ciudadano);
      setSelectedTramite(null);
    } catch (err) {
      console.error(err);
      alert(translations[language].errorGuardarTramite);
    }
  };

const renderTramiteForm = () => {
  if (!selectedTramite) return null;

  const formArray = usuario.FormularisTramit[selectedTramite];
  const form = formArray?.[0] || {};
  const tramiteInfo = tramites.find(t => t.key === selectedTramite);

  return (
    <div className="tramite-float-panel futuristic">
      {/* X de tancament */}
      <button
        type="button"
        className="tramite-close-btn"
        onClick={() => setSelectedTramite(null)}
        aria-label="Tancar formulari"
      >
        ×
      </button>

      {/* HEADER AMB IMATGE */}
      <div className="tramite-form-hero">
        <img src={tramiteInfo.image} alt={tramiteInfo.label} />
        <div className="tramite-hero-glow" />
        <h3>{tramiteInfo.label}</h3>
      </div>

      <form className="tramite-form" onSubmit={handleTramiteSubmit}>
        {Object.keys(form)
          .filter(k => k !== "estat" && k !== "creatEl")
          .map(field => (
            <div className="form-group futuristic-input" key={field}>
              <label>
                {fieldTranslations[language][field] || field}
              </label>
              <input
                type="text"
                name={field}
                value={form[field] || ""}
                onChange={handleTramiteChange}
              />
            </div>
          ))}

        <button type="submit" className="btn-futuristic">
          {translations[language].guardarTramite}
        </button>
      </form>
    </div>
  );
};


return (
  <div className="tramite-page">
    <NavbarCiudadano usuario={usuario} />

    <h2>{translations[language].tramitesDisponibles}</h2>

    <div className="tramites-container-wrapper">

      <div className="tramites-container2">
        {tramites.map(tramite => (
          <div
            key={tramite.key}
            className="game-card"
            onClick={() => handleTramiteSelect(tramite.key)}
          >

            <div className="game-card-image">
              <img
                src={tramite.image}
                alt={tramite.label}
              />
            </div>

            <div className="game-card-title">
              {tramite.label}
            </div>
          </div>
        ))}
      </div>

      <div className="imagenTramites">
        <img
          src="images/tramitesImage.png"
          alt="Seguridad ciudadana"
          className="imagen-tramite"
        />
      </div>

    </div>

    {renderTramiteForm()}
  </div>
);


}

export default Tramites;
