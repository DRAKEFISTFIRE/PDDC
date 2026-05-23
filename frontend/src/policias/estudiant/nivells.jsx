import React, { useEffect, useState } from "react";
import NavbarPolicia from "../../menu-componentePolicia/NavbarPolicia.jsx";
import "./nivells.css";
import { useNavigate } from "react-router-dom";

function MapaCiudad() {

  const navigate = useNavigate();

  const [nivelesDesbloqueados, setNivelesDesbloqueados] = useState([]);


  // CONFIGURACION NIVELES

  const niveles = [

    {
      id: 1,
      url: "/policias/Mapa/nivel1",
      pos: { top: "70%", left: "20%" }
    },

    {
      id: 2,
      url: "/policias/Mapa/nivel2",
      pos: { top: "55%", left: "35%" }
    },

    {
      id: 3,
      url: "/policias/Mapa/nivel3",
      pos: { top: "60%", left: "55%" }
    },

    {
      id: 4,
      url: "/policias/Mapa/nivel4",
      pos: { top: "40%", left: "70%" }
    },

    {
      id: 5,
      url: "/policias/Mapa/nivel5",
      pos: { top: "30%", left: "50%" }
    }

  ];


  // CARGAR PROGRESO

useEffect(() => {
  const nivelesGuardados = JSON.parse(localStorage.getItem("nivelesDesbloqueados")) || [1];
  
  const tieneMapaCompleto = [1, 2, 3, 4].every(n => nivelesGuardados.includes(n));
  
  let desbloqueados = [1];
  if (tieneMapaCompleto) desbloqueados.push(2);

  setNivelesDesbloqueados(desbloqueados);
}, []);


  // IR NIVEL

  const irNivel = (nivel) => {

    if (nivelesDesbloqueados.includes(nivel.id)) {

      navigate(nivel.url);

    }

  };



  return (

    <div className="home-policia">

      <NavbarPolicia />

      <div className="mapa-container">

        <img src="/images/fondoMap.png" className="mapa-fondo" />


        {niveles.map((nivel) => (

          <div

            key={nivel.id}

            className={`map-circle ${
              nivelesDesbloqueados.includes(nivel.id)
              ? "desbloqueado"
              : "bloqueado"
            }`}

            style={nivel.pos}

            onClick={() => irNivel(nivel)}

          >

            {nivel.id}

          </div>

        ))}


      </div>

    </div>

  );

}

export default MapaCiudad;
