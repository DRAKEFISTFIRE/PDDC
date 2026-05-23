import React, { useState, useEffect } from "react";
import "./recuperar.css";

function Recuperar() {
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nuevaPass, setNuevaPass] = useState("");
  const [step, setStep] = useState(1); // 1 = enviar correo, 2 = verificar código

  // Generar ruta aleatoria i canviar la URL cada X segons
  useEffect(() => {
    const generarRuta = () => {
      const randomHex = Math.random().toString(36).substring(2, 10); // 8 caràcters aleatoris
      window.history.replaceState(null, "", `/${randomHex}`);
    };

    // Generar ruta inicial
    generarRuta();

    // Canviar ruta cada 5 segons (5000 ms)
    const interval = setInterval(generarRuta, 5000);

    // Netejar interval al desmuntar
    return () => clearInterval(interval);
  }, []);

  const handleEnviarCorreo = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/recuperar/generar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Se ha enviado un código a tu correo. Revisa la bandeja de entrada.");
        setStep(2);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Error de conexión con el servidor");
    }
  };

  const handleVerificarCodigo = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/recuperar/verificar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, codigo, nuevaPass }),
      });
      const data = await res.json();

      if (res.ok) {
        alert(data.message);
        setStep(1);
        setEmail("");
        setCodigo("");
        setNuevaPass("");
        window.location.href = "http://localhost:3000/";
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Error de conexión con el servidor");
    }
  };

  return (
    <div className="recuperar-container">
      <h2>Recuperar Contraseña</h2>

      {step === 1 && (
        <form onSubmit={handleEnviarCorreo}>
          <input
            type="email"
            placeholder="Introduce tu correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit" className="btn">Enviar Código</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerificarCodigo}>
          <p>Se ha enviado un código a tu correo. Introduce el código recibido:</p>
          <input
            type="text"
            placeholder="Código recibido"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Nueva contraseña"
            value={nuevaPass}
            onChange={(e) => setNuevaPass(e.target.value)}
            required
          />
          <button type="submit" className="btn">Cambiar Contraseña</button>
        </form>
      )}
    </div>
  );
}

export default Recuperar;
