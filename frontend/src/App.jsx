import React, { useState, useEffect } from 'react';
import './css/app.css';
import { useNavigate } from 'react-router-dom';

function App() {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));

  // === ESTATS ===
  const [role, setRole] = useState(''); // tipus d'usuari per registre
  const [dni, setDni] = useState('');
  const [emailCitizen, setEmailCitizen] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true); // per evitar render prematur

  const [policeForm, setPoliceForm] = useState({
    name: '',
    badge: '',
    rank: '',
    unit: '',
    years: '',
    email: '',
    password: '',
    message: '',
  });

  const [isLogin, setIsLogin] = useState(false); // si està en mode login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isPoliceLogin, setIsPoliceLogin] = useState(false); // checkbox "Sóc policia"
  const [policeBadgeLogin, setPoliceBadgeLogin] = useState(''); // número de placa al login

const redirectAccordingToRole = (rol) => {
    if (rol === "Ciudadano") navigate("/menu-ciudadano");
    else if (rol === "Policia") navigate("/menu-policia");
  };

useEffect(() => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (token && user) {
    const parsedUser = JSON.parse(user);

    if (parsedUser?.rol === "Policia") {
      navigate("/menu-policia");
    } else if (parsedUser?.rol === "Ciudadano") {
      navigate("/menu-ciudadano");
    }
  }

  // Si no hi ha token o user, acabem el loading i mostrem login
  setLoading(false);
}, [navigate]);



  // Si aún está cargando, mostramos algo
  if (loading) return <div style={{color: "white", textAlign:"center", marginTop:"50px"}}>Cargando...</div>;

  // === FUNCIÓ REGISTRE CIUTADÀ ===
const handleCitizenSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await fetch("http://localhost:5000/api/ciudadano/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: "",
        apellido: "",
        dni,
        correo: emailCitizen,
        password,
        telefono: "",
        direccion: "",
        fechaNacimiento: null,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      alert(data.message);

      // Si el registre retorna directament token i usuari:
      if (data.token && data.user) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setToken(data.token);   // ✅ agregar
        setUser(data.user);
      } else {
        // Si no, fem login automàtic
        const loginResponse = await fetch("http://localhost:5000/api/ciudadano/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ correo: emailCitizen, password }),
        });
        const loginData = await loginResponse.json();
        if (loginResponse.ok) {
          localStorage.setItem("token", loginData.token);
          localStorage.setItem("user", JSON.stringify(loginData.user));
        } else {
          alert("Error iniciant sessió automàticament.");
          return;
        }
      }

      // Redirigeix després del login automàtic
      navigate("/menu-ciudadano");

      setDni("");
      setEmailCitizen("");
      setPassword("");
      setRole("");

    } else {
      alert("Error: " + data.message);
    }
  } catch (err) {
    console.error(err);
    alert("Error de connexió amb el servidor");
  }
};



const handleLogin = async (e) => {
  e.preventDefault();

  try {
    let response;

    // === 🔵 LOGIN POLICIA ===
    if (isPoliceLogin) {
      response = await fetch("http://localhost:5000/api/policia/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: loginEmail,
          password: loginPassword,
          badge: policeBadgeLogin,
        }),
      });

    } else {
      // === 🟢 LOGIN CIUTADÀ ===
      response = await fetch("http://localhost:5000/api/ciudadano/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: loginEmail,
          password: loginPassword,
        }),
      });
    }

    const data = await response.json();

    if (!response.ok) {
      alert("Error: " + data.message);
      return;
    }

    // Guarda token i usuari
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    // === 🔀 REDIRECCIÓ SEGONS ROL ===
    if (data.user.rol === "Policia") {
      navigate("/menu-policia");
    } else {
      navigate("/menu-ciudadano");
    }

  } catch (err) {
    console.error(err);
    alert("Error de connexió amb el servidor");
  }
};

  // === FUNCIONS POLICIA ===
const handlePoliceSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData();
  
  // Camps de text
  formData.append("name", policeForm.name);
  formData.append("badge", policeForm.badge);
  formData.append("rank", policeForm.rank);
  formData.append("unit", policeForm.unit);
  formData.append("years", policeForm.years);
  formData.append("email", policeForm.email);
  formData.append("message", policeForm.message);

  // Fitxers (els noms han de coincidir amb els de multer)
  if (policeForm.dniPhotoFile) {
    formData.append("dniPhoto", policeForm.dniPhotoFile);
  }
  if (policeForm.badgePhotoFile) {
    formData.append("badgePhoto", policeForm.badgePhotoFile);
  }

  try {
    const response = await fetch("http://localhost:5000/api/mailer/policia", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      alert("Formulari policial enviat correctament!");
      
      // Reset
      setPoliceForm({
        name: "",
        badge: "",
        rank: "",
        unit: "",
        years: "",
        email: "",
        message: "",
        dniPhoto: "",
        badgePhoto: "",
        dniPhotoFile: null,
        badgePhotoFile: null
      });

    } else {
      alert("Error: " + data.message);
    }
  } catch (err) {
    console.error(err);
    alert("Error de connexió amb el servidor");
  }
};


const handleImageChange = (e, field) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => setPoliceForm(prev => ({
      ...prev,
      [field]: reader.result,         // per la preview
      [`${field}File`]: file           // per enviar al backend
    }));
    reader.readAsDataURL(file);
  }
};


  return (
    <div className="container animated-container" style={{ position: 'relative', zIndex: 10 }}>
      <img src="/images/logoPDDC.png" alt="PDDC Logo" className="logo" />

      {/* BOTÓ CANVI LOGIN / REGISTRE */}
      {!role && !isLogin && (
        <>
          <h1>PDDC - Formulari de registre</h1>
          <label className="role-label">Selecciona tipus d'usuari:</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="role-select"
          >
            <option value="">--Selecciona--</option>
            <option value="ciutada">Ciutadà</option>
            <option value="policia">Policia</option>
          </select>
          <button className="btn" onClick={() => setIsLogin(true)}>
            Ja tens compte? Inicia Sessió
          </button>
        </>
      )}

      {/* === FORMULARI LOGIN === */}
      {/* === FORMULARI LOGIN === */}
    {isLogin && (
      <form className="form enhanced-form" onSubmit={handleLogin}>
        <h2 className="form-title">Iniciar Sessió</h2>
        <input 
          type="text" 
          placeholder="DNI" 
          value={dni} 
          onChange={e => setDni(e.target.value)} 
          required 
        />

        {/* Email */}
        <input
          type="email"
          placeholder="Correu electrònic"
          value={loginEmail}
          onChange={(e) => setLoginEmail(e.target.value)}
          required
        />

        {/* Password */}
        <div className="password-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="show-password-btn"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Amaga la contrasenya" : "Mostra la contrasenya"}
          >
            {/* SVG */}
          </button>
        </div>

        {/* Checkbox Policia */}
        <div className="checkbox-wrapper">
          <input
            type="checkbox"
            id="policeCheck"
            checked={isPoliceLogin}
            onChange={() => setIsPoliceLogin(!isPoliceLogin)}
          />
          <label htmlFor="policeCheck">Sóc policia</label>
        </div>

        {/* Input número de placa només si el checkbox està activat */}
        {isPoliceLogin && (
          <input
            type="text"
            className="form-input"
            placeholder="Número de placa"
            value={policeBadgeLogin}
            onChange={(e) => setPoliceBadgeLogin(e.target.value)}
            required
          />
        )}

        <button type="submit" className="btn">Inicia Sessió</button>

        {/* NUEVO BOTÓN RECUPERAR CONTRASEÑA */}
        <button
          type="button"
          className="btn btn-link"
          onClick={() => navigate("/recuperar")}
          style={{ marginTop: "10px" }}
        >
          No recuerdas la contraseña? Recupérala
        </button>


        <button type="button" className="btn btn-secondary" onClick={() => setIsLogin(false)}>
          Cancel·la
        </button>
      </form>
    )}


      {/* === FORMULARI CIUTADÀ === */}
      {role === 'ciutada' && (
        <form className="form enhanced-form" onSubmit={handleCitizenSubmit}>
          <button type="button" className="close-form-btn" onClick={() => setRole('')}>✖</button>
          <h2 className="form-title">Formulari Ciutadà</h2>
          <input type="text" placeholder="DNI" value={dni} onChange={e => setDni(e.target.value)} required />
          <div className="password-wrapper">
            <input 
              type="email" 
              placeholder="Correu electrònic" 
              value={emailCitizen} 
              onChange={(e) => setEmailCitizen(e.target.value)} 
              required
            />

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="show-password-btn"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Amaga la contrasenya" : "Mostra la contrasenya"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="#00bfff">
              <path d="M12 5c-7 0-10 7-10 7s3 7 10 7 10-7 10-7-3-7-10-7zm0 12c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8a3 3 0 100 6 3 3 0 000-6z"/>
            </svg>
          </button>
          </div>
          <button type="submit" className="btn">Registrar-se</button>
        </form>
      )}

      {/* === FORMULARI POLICIA === */}
      {role === 'policia' && (
        <form onSubmit={handlePoliceSubmit} className="form enhanced-form">
          <button type="button" className="close-form-btn" onClick={() => setRole('')}>✖</button>
          <h2 className="form-title">Formulari Policial</h2>
          <input type="text" placeholder="Nom complet" value={policeForm.name} onChange={e => setPoliceForm({...policeForm, name: e.target.value})} required />
          {/* Foto DNI */}
          <div className="photo-upload">
            <label className="photo-label">Fotografia del DNI</label>
            <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, 'dniPhoto')} className="file-input" />
            {policeForm.dniPhoto && <img src={policeForm.dniPhoto} alt="DNI Preview" className="preview-img" />}
          </div>
          <input type="text" placeholder="Número de placa" value={policeForm.badge} onChange={e => setPoliceForm({...policeForm, badge: e.target.value})} required />
          {/* Foto placa */}
          <div className="photo-upload">
            <label className="photo-label">Fotografia de la placa policial</label>
            <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, 'badgePhoto')} className="file-input" />
            {policeForm.badgePhoto && <img src={policeForm.badgePhoto} alt="Badge Preview" className="preview-img" />}
          </div>
          {/* Rang */}
          <div className="rank-select-wrapper">
            <label className="photo-label">Rang Policial</label>
            <select
              className="rank-select-police"
              value={policeForm.rank}
              onChange={e => setPoliceForm({...policeForm, rank: e.target.value})}
              required
            >
              <option value="">-- Selecciona Rang --</option>
              <option value="agent">Agent 👮‍♂️</option>
              <option value="caporal">Caporal 🧢</option>
              <option value="sergent">Sergent ⭐</option>
              <option value="inspector">Inspector 🎖️</option>
              <option value="subinspector">Subinspector 🎖️</option>
              <option value="comissari">Comissari 🏅</option>
            </select>
          </div>

          <input type="text" placeholder="Unitat Assignada" value={policeForm.unit} onChange={e => setPoliceForm({...policeForm, unit: e.target.value})} required />
          <input type="number" placeholder="Anys de servei" value={policeForm.years} onChange={e => setPoliceForm({...policeForm, years: e.target.value})} required min="0" />
          <input type="email" placeholder="Correu institucional" value={policeForm.email} onChange={e => setPoliceForm({...policeForm, email: e.target.value})} required />
          <textarea placeholder="Missatge a la central" value={policeForm.message} onChange={e => setPoliceForm({...policeForm, message: e.target.value})} />
          <button type="submit" className="btn btn-police">Enviar a la central</button>
        </form>
      )}
    </div>
  );
  }


export default App;
