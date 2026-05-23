import React, { useState, useEffect } from "react";
import NavbarCiudadano from "../menu-componenteCiudadano/NavbarCiudadano.jsx";
import axios from "axios";
import "./perfil.css";
import "./misions.css";

import { missions } from "./misions.js"; // ajusta la ruta


const translations = {
  es: {
    mision: "Misión",
    cargar: "Cargando...",
    guardarCambios: "Guardar cambios",
    tusTramites: "Tus trámites",
    denunciasEnviadas: "Denuncias enviadas",
    denunciasRecibidas: "Denuncias recibidas",
    campos: {
      adrecaNova: "Dirección nueva",
      adrecaAntiga: "Dirección antigua",
      adreca: "Dirección",
      dataAlta: "Fecha de alta",
      dataCanvi: "Fecha de cambio",
      motiu: "Motivo",
      tipusTramit: "Tipo de trámite",
      nomFill: "Nombre del hijo",
      cognomsFill: "Apellidos del hijo",
      dataNaixement: "Fecha de nacimiento",
      oficina: "Oficina",
      sexe: "Sexo",
      nomPare: "Nombre del padre",
      nomMare: "Nombre de la madre",
      hospital: "Hospital",
      observacions: "Observaciones",
      destinatario: "Destinatario",
      descripcion: "Descripción",
      estado: "Estado",
      fecha: "Fecha",
      remitente: "Remitente",
      nombreDenunciado: "Denunciado",
      nombreDenunciante: "Denunciante",
      dniDenunciante: "DNI denunciante",
      dniDenunciado: "DNI denunciado",
      nombre: "Nombre",
      apellido: "Apellido",
      correo: "Correo",
      dni: "DNI",
      telefono: "Teléfono",
      direccion: "Dirección",
      fechaNacimiento: "Fecha de nacimiento"
    }
  },
  ca: {
    mision: "Missió",
    cargar: "Carregant...",
    guardarCambios: "Guardar canvis",
    tusTramites: "Els teus tràmits",
    denunciasEnviadas: "Denúncies enviades",
    denunciasRecibidas: "Denúncies rebudes",
    campos: {
      adrecaNova: "Adreça nova",
      adrecaAntiga: "Adreça antiga",
      adreca: "Adreça",
      dataAlta: "Data d'alta",
      dataCanvi: "Data de canvi",
      motiu: "Motiu",
      tipusTramit: "Tipus de tràmit",
      nomFill: "Nom del fill",
      cognomsFill: "Cognoms del fill",
      dataNaixement: "Data de naixement",
      oficina: "Oficina",
      sexe: "Sexe",
      nomPare: "Nom del pare",
      nomMare: "Nom de la mare",
      hospital: "Hospital",
      observacions: "Observacions",
      destinatario: "Destinatari",
      descripcion: "Descripció",
      estado: "Estat",
      fecha: "Data",
      remitente: "Remitent",
      nombreDenunciado: "Denunciat",
      nombreDenunciante: "Denunciant",
      dniDenunciante: "DNI denunciant",
      dniDenunciado: "DNI denunciat",
      nombre: "Nom",
      apellido: "Cognoms",
      correo: "Correu",
      dni: "DNI",
      telefono: "Telèfon",
      direccion: "Adreça",
      fechaNacimiento: "Data de naixement"
    }
  },
  en: {
    mision: "Mission",
    cargar: "Loading...",
    guardarCambios: "Save changes",
    tusTramites: "Your procedures",
    denunciasEnviadas: "Sent complaints",
    denunciasRecibidas: "Received complaints",
    campos: {
      adrecaNova: "New address",
      adrecaAntiga: "Old address",
      adreca: "Address",
      dataAlta: "Registration date",
      dataCanvi: "Change date",
      motiu: "Reason",
      tipusTramit: "Procedure type",
      nomFill: "Child's name",
      cognomsFill: "Child's surname",
      dataNaixement: "Birth date",
      oficina: "Office",
      sexe: "Sex",
      nomPare: "Father's name",
      nomMare: "Mother's name",
      hospital: "Hospital",
      observacions: "Observations",
      destinatario: "Recipient",
      descripcion: "Description",
      estado: "Status",
      fecha: "Date",
      remitente: "Sender",
      nombreDenunciado: "Accused",
      nombreDenunciante: "Complainant",
      dniDenunciante: "Complainant DNI",
      dniDenunciado: "Accused DNI",
      nombre: "First name",
      apellido: "Last name",
      correo: "Email",
      dni: "DNI",
      telefono: "Phone",
      direccion: "Address",
      fechaNacimiento: "Birth date"
    }
  }
};

const tramitesLabels = {
  es: {
    naixement: "Formulario de Nacimiento",
    dni: "Trámite DNI",
    empadronament: "Empadronamiento",
    canviDomicili: "Cambio de domicilio",
    certificatPenals: "Certificado de Penales",
    denunciasEnviadas: "Enviar Denuncia",
    denunciasRecibidas: "Denuncias recibidas"
  },
  ca: {
    naixement: "Formulari de Naixement",
    dni: "Tràmit DNI",
    empadronament: "Empadronament",
    canviDomicili: "Canvi de domicili",
    certificatPenals: "Certificat de Penals",
    denunciasEnviadas: "Enviar denúncia",
    denunciasRecibidas: "Denúncies rebudes"
  },
  en: {
    naixement: "Birth Form",
    dni: "DNI Procedure",
    empadronament: "Registration",
    canviDomicili: "Change of Address",
    certificatPenals: "Criminal Record Certificate",
    denunciasEnviadas: "Send Complaint",
    denunciasRecibidas: "Received Complaints"
  }
};


// Definim els camps a mostrar per cada tràmit
const tramitesMostrar = {
  naixement: ["nomFill", "dataNaixement"],
  dni: ["tipusTramit", "oficina"],
  empadronament: ["adreca", "dataAlta"],
  canviDomicili: ["adrecaAntiga", "adrecaNova"],
  certificatPenals: ["motiu", "dataSol·licitud"],
  denunciasEnviadas: ["nombreDenunciado","tipo","fecha","estado"],
  denunciasRecibidas: ["remitente","tipo","fecha","estado"]
};

const missionTitles = {
  es: {
    perfil: "Completa tu perfil",
    foto: "Sube tu foto de perfil",
    primerTramite: "Envía tu primer trámite",
    tresTramites: "Completa 3 trámites",
    nivel5: "Alcanza nivel 5",
    denuncia: "Envía una denuncia",
    nivel12: "Alcanza nivel 12"
  },
  ca: {
    perfil: "Completa el teu perfil",
    foto: "Puja la teva foto de perfil",
    primerTramite: "Envia el teu primer tràmit",
    tresTramites: "Completa 3 tràmits",
    nivel5: "Aconsegueix nivell 5",
    denuncia: "Envia una denúncia",
    nivel12: "Aconsegueix nivell 12"
  },
  en: {
    perfil: "Complete your profile",
    foto: "Upload your profile photo",
    primerTramite: "Send your first procedure",
    tresTramites: "Complete 3 procedures",
    nivel5: "Reach level 5",
    denuncia: "Send a complaint",
    nivel12: "Reach level 12"
  }
};





function PerfilCiudadano() {
  const [usuario, setUsuario] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [language, setLanguage] = useState(localStorage.getItem("language") || "es");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [misiones, setMisiones] = useState([]);
  const [showMissions, setShowMissions] = useState(false);
const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

useEffect(() => {
  if (!user?._id || !token) return;

  const fetchUsuarioYMisiones = async () => {
    try {
      // Llamadas paralelas: usuario + misiones
      const [resUsuario, resMisiones] = await Promise.all([
        axios.get(`http://localhost:5000/api/ciudadano/${user._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:5000/api/misiones/${user._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      // Setear usuario
      setUsuario(resUsuario.data);

      // Normalizar porcentaje y usar misiones base si no hay ninguna
      const misionesBackend = resMisiones.data || [];
      const misionesFinales = misionesBackend.length
        ? misionesBackend.map(m => ({ ...m, progreso: m.progreso ?? 0 }))
        : missions.map(m => ({ ...m, progreso: 0, completada: false }));

      console.log("Misiones cargadas:", misionesFinales);

      setMisiones(misionesFinales);
    } catch (err) {
      console.error("Error cargando usuario o misiones:", err);
      setMisiones([]);
    }
  };

  fetchUsuarioYMisiones();
}, [user, token]);



  // === Completar misión ===
  const completarMision = async (missionKey) => {
    if (!usuario) return;
    try {
      const res = await axios.post(
        "http://localhost:5000/api/misiones/completar",
        { usuarioId: usuario._id, missionKey },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMisiones(prev =>
        prev.map(m =>
          m.key === missionKey ? { ...m, completada: true, progreso: 100 } : m
        )
      );

      setUsuario(prev => ({
        ...prev,
        puntos: res.data.usuario.puntos,
        xp: res.data.usuario.xp,
        nivel: res.data.usuario.nivel
      }));
    } catch (err) {
      console.error("Error completando misión:", err);
    }
  };



  // Escuchar cambios de idioma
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
    setUsuario(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);

    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUsuario(prev => ({ ...prev, fotoPerfil: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usuario) return;

    try {
      const formData = new FormData();
      Object.keys(usuario).forEach(key => {
        if (key !== "fotoPerfil") formData.append(key, usuario[key]);
      });
      if (selectedFile) formData.append("fotoPerfil", selectedFile);

      const res = await axios.put(
        `http://localhost:5000/api/ciudadano/${usuario._id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("Perfil actualizado correctamente!");
      setUsuario(res.data);
    } catch (err) {
      console.error("Error al actualizar perfil:", err);
      alert("Error al actualizar el perfil");
    }
  };

  if (!usuario) return <p>{translations[language].cargar}</p>;

  const fotoUrl = usuario.fotoPerfil?.startsWith("http")
    ? usuario.fotoPerfil
    : `http://localhost:5000${usuario.fotoPerfil}`;

  const camposUsuario = ["nombre","apellido","correo","dni","telefono","direccion","fechaNacimiento"];

  return (
    <div className="perfil-page">
      <NavbarCiudadano usuario={usuario} />
      <div className="perfil-container">
        <div className="perfil-header">
          <div className="perfil-avatar">
            <img src={fotoUrl || "/images/default-profile.png"} alt="Foto de perfil" />
            <input type="file" onChange={handleFileChange} />
          </div>
          <h2>{usuario.nombre} {usuario.apellido}</h2>
        </div>
{/* BOTÓN PARA ABRIR/CERRAR SIDEBAR */}
<button 
  className="sidebar-toggle-btn" 
  onClick={() => setSidebarOpen(!sidebarOpen)}
>
  ☰
</button>

{/* BARRA LATERAL */}
<nav className={`perfil-sidebar ${sidebarOpen ? "open" : ""}`}>
  <ul>
    <li>
      <button onClick={() => {
        document.getElementById("perfil-seccion").scrollIntoView({ behavior: "smooth" });
        setSidebarOpen(false); // se cierra al hacer click
      }}>Perfil</button>
    </li>
    <li>
      <button onClick={() => {
        document.getElementById("tramites-seccion").scrollIntoView({ behavior: "smooth" });
        setSidebarOpen(false);
      }}>{translations[language].tusTramites}</button>
    </li>
    <li>
      <button onClick={() => {
        document.getElementById("misiones-seccion").scrollIntoView({ behavior: "smooth" });
        setSidebarOpen(false);
      }}>{translations[language].mision}</button>
    </li>
  </ul>
</nav>

<div className="nivel-container">
  <div className="nivel-circulo">{usuario.nivel || 1}</div>

  <div className="nivel-barra-bg" style={{ position: "relative", height: "20px" }}>
    {/* Barra de progrés */}
    <div
      className="nivel-barra-fill"
      style={{
        width: (() => {
          const xpActual = usuario.xp || 0;
          let nivel = 1, acumulado = 0, umbral = 40;

          while (xpActual >= acumulado + umbral) {
            acumulado += umbral;
            umbral += 40;
            nivel++;
          }

          const xpNivelActual = xpActual - acumulado;
          return `${(xpNivelActual / umbral) * 100}%`;
        })(),
        height: "100%",
        backgroundColor: "#00f", // blau
        transition: "width 0.5s ease-in-out"
      }}
    ></div>

    {/* Ocell */}
    <img
      src="/images/barrIcon.png"
      alt="nivel icon"
      className="nivel-icon"
      style={{
        position: "absolute",
        top: "-12px",
        left: (() => {
          const xpActual = usuario.xp || 0;
          let nivel = 1, acumulado = 0, umbral = 40;

          while (xpActual >= acumulado + umbral) {
            acumulado += umbral;
            umbral += 40;
            nivel++;
          }

          const xpNivelActual = xpActual - acumulado;
          return `${(xpNivelActual / umbral) * 100}%`;
        })(),
        transform: "translateX(-50%)",
        transition: "left 0.5s ease-in-out"
      }}
    />
  </div>
</div>





        <form className="perfil-form" id="perfil-seccion" onSubmit={handleSubmit}>
          {camposUsuario.map(field => (
            <div className="form-group" key={field}>
              <label>{translations[language].campos[field] || field}</label>
              <input
                type={field === "correo" ? "email" : field === "fechaNacimiento" ? "date" : "text"}
                name={field}
                value={usuario[field] || ""}
                onChange={handleChange}
                disabled={field === "correo"}
              />
            </div>
          ))}
          <button className="btn-police" type="submit">{translations[language].guardarCambios}</button>
        </form>

<div className="missions-container" id="misiones-seccion">
  <button
    className="missions-toggle"
    onClick={() => setShowMissions(!showMissions)}
  >
    {language === "es" ? "Misión" : language === "ca" ? "Missió" : "Mission"}{" "}
    <span>{showMissions ? "▲" : "▼"}</span>
  </button>

{showMissions && (
  <>
    {misiones && misiones.length > 0 ? (
      <ul className="perfil-missions inside">
        {misiones.map((m, idx) => (
          <li
            key={m.id || idx}
            className={`mission-item ${m.completada ? "completed" : ""}`}
          >
            <div className="mission-info">
              <span className="mission-title">{m.descripcion}</span>

              <small className="mission-reward">
                +{m.puntos} pts · +{m.xp} XP
              </small>

              <small className={`mission-status ${m.completada ? "done" : "progress"}`}>
                {m.completada ? "✅ Completada" : `⏳ ${m.progreso || 0}%`}
              </small>
            </div>

            <div className="progress-bar-bg">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${m.progreso || 0}%`,
                  transition: "width 0.6s ease-in-out"
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p>{translations[language]?.cargar || "Cargando misiones..."}</p>
    )}
  </>
)}
</div>

          

<div className="perfil-historial">
  <h3>{translations[language].tusTramites}</h3>

  {usuario.FormularisTramit && Object.keys(tramitesMostrar).map(key => {
    const arrayTramites = usuario.FormularisTramit[key] || [];
    if (arrayTramites.length === 0) return null;

    return (
      <div key={key} className="perfil-tramite-section" id="tramites-seccion">
        {/* Título del trámite traducido */}
        <h4 className="section-title">{tramitesLabels[language][key] || key}</h4>

        <div className="tramite-slider">
          {arrayTramites.map((item, idx) => (
            <div key={idx} className="tramite-card small">
              {tramitesMostrar[key].map(campo => (
                <p key={campo}>
                  <strong>{translations[language].campos[campo] || campo}:</strong>{" "}
                  {item[campo]
                    ? item[campo] instanceof Date || !isNaN(Date.parse(item[campo]))
                      ? new Date(item[campo]).toLocaleDateString()
                      : item[campo]
                    : "-"}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  })}
</div>



      </div>


    </div>
  );
}

export default PerfilCiudadano;
