import React, { useState, useEffect } from "react";
import NavbarCiudadano from "./menu-componenteCiudadano/NavbarCiudadano.jsx";
import Banner from "./menu-componenteCiudadano/bannerpage.jsx";
import CookiesManager from "./cookies/cookies.jsx";

function MenuCiudadano() {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUsuario(JSON.parse(storedUser));
    }
  }, []);

  return (
    <div className="home-policia">
      <NavbarCiudadano usuario={usuario} />
      <Banner />
      <CookiesManager />
      <footer className="footer">© 2025 Portal Ciudadano | Policía Local</footer>
    </div>
  );
}

export default MenuCiudadano;
