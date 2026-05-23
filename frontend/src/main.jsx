import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import MenuCiudadano from "./MenuCiudadano.jsx";
import MenuPolicia from "./MenuPolicia.jsx";
import Recuperar from "./recuperar/recuperar.jsx"; // <--- aquí
import EnviarCaso from "./enviarCasos/casos.jsx"; // <--- aquí
import PerfilCiudadano from "./perfilCiudadano/perfil.jsx";
import "./index.css";
import EnviarContacto from "./contacto/contacto.jsx";
import Home from "./MenuCiudadano.jsx";
import Tramites from "./tramites/tramites.jsx"
import ProtectedRoute from "./ProtectedRoute.jsx";
import BotigaOnline from "./botiga/botiga.jsx";
import JustificarCompra from "./botiga/ComprovarCompra.jsx";
import Notfound from "./404/404.jsx";

//import rutas policias
import HomePolicias from "./policias/Home/Home.jsx"
import Mapa from "./policias/estudiant/nivells.jsx"
//import nivells
import Nivell1 from "./policias/estudiant/nivells/nivell1/nivell1.jsx";
import Nivell2 from "./policias/estudiant/nivells/nivell2/nivell2.jsx";
import PerfilPolicia from "./policias/perfilPolicias/perfil.jsx";
import TrobarCasos from "./policias/trobarCasos/Trobarcasos.jsx";
import GetionCasos from "./policias/gestioCasos/Gestioncasos.jsx";
import GestionCiudadanos from "./policias/gestioCiutadans/Gestionciudadanos.jsx";
import GestionTramites from "./policias/gestioTramits/Gestiontramites.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
<BrowserRouter>
  <Routes>
    {/* App es el login/registro */}
    <Route path="/" element={<App />} />

    {/* Rutas polis*/}
    <Route path="/menu-policia" element={<ProtectedRoute><MenuPolicia /></ProtectedRoute>} />
    {/* Menús protegidos */}
    <Route path="/menu-ciudadano" element={<ProtectedRoute><MenuCiudadano /></ProtectedRoute>} />
    {/*Rutas para ciudadanos*/}
    <Route path="/tramites" element={<Tramites />} />
    <Route path="/enviarCasos" element={<EnviarCaso />} />
    <Route path="/contacto" element={<EnviarContacto />} />
    <Route path="/perfil-ciudadano" element={<PerfilCiudadano />} />
    <Route path="/recuperar" element={<Recuperar />} />
    <Route path="/botiga-online" element={<BotigaOnline />} />
    <Route path="/justificar-compra" element={<JustificarCompra />} />
    {/**Rutas para policias*/}
    <Route path="/policias/Home" element={<HomePolicias />} />
    <Route path="/policias/MapadeNiveles" element={<Mapa />} />
    <Route path="/policias/Mapa/nivel1" element={<Nivell1 />} />
    <Route path="/policias/Mapa/nivel2" element={<Nivell2 />} />
    <Route path="/policias/perfil-policia" element={<PerfilPolicia />} />
    <Route path="/policias/buscar-casos" element={<TrobarCasos />} />
    <Route path="/policias/gestion-casos" element={<GetionCasos />} />
    <Route path="/policias/gestion-ciudadanos" element={<GestionCiudadanos />} />
    <Route path="/policias/gestion-tramites" element={<GestionTramites />} />
    {/* Ruta catch-all */}
    <Route path="/recuperar" element={<Recuperar />} />
    <Route path="/error-404" element={<Notfound />} />
    <Route path="*" element={<Notfound />} />

  </Routes>
</BrowserRouter>

  </React.StrictMode>
);
