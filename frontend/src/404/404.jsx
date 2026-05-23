import React from "react";
import { useNavigate } from "react-router-dom";

function Error404() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: "3rem", textAlign: "center" }}>
      <h1 style={{ fontSize: "3rem", color: "#ff4d4f" }}>404</h1>
      <p style={{ fontSize: "1.5rem" }}>La página que buscas no existe.</p>
      <button
        onClick={() => navigate("/")}
        style={{
          marginTop: "2rem",
          padding: "0.8rem 1.5rem",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#00bfff",
          color: "#fff",
          cursor: "pointer",
          fontWeight: "700",
        }}
      >
        Volver al Inicio
      </button>
    </div>
  );
}

export default Error404;
