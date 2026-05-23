import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ user, requiredRole, children }) {
  if (!user) {
    // Si no hi ha usuari, redirigeix a login
    return <Navigate to="/" replace />;
  }

  if (requiredRole && user.rol !== requiredRole) {
    // Si el rol no coincideix, redirigeix segons rol
    return user.rol === "Ciudadano" ? (
      <Navigate to="/menu-ciudadano" replace />
    ) : (
      <Navigate to="/menu-policia" replace />
    );
  }

  return children;
}

export default ProtectedRoute;
