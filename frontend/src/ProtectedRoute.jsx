import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    // Si no hay token, redirige a login
    return <Navigate to="/" replace />;
  }

  // Si hay token, muestra el componente protegido
  return children;
};

export default ProtectedRoute;
