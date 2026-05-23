// models/policias.js
import mongoose from "mongoose";

const policiaSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    apellido: { type: String, default: "" },
    correo: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    dni: { type: String, required: true, unique: true },
    badge: { type: String, required: true },
    rank: { type: String, required: true },
    unit: { type: String },
    years: { type: Number, default: 0 },
    telefono: { type: String, default: "" },
    casos: { type: Array, default: [] },
    notificaciones: [
      {
        tipo:        { type: String, default: "info" },
        titulo:      { type: String, default: "Notificación" },
        descripcion: { type: String, default: "" },
        texto:       { type: String, default: "" },
        key:         { type: String, default: "" },
        fecha:       { type: Date, default: Date.now },
        leido:       { type: Boolean, default: false }
      }
    ],
    titulos: { type: Array, default: [] },

    racha: { type: Number, default: 0 },
    nivel: { type: Number, default: 1 },
    rol: { type: String, default: "Policia" },

    horaentrada: { type: Date, default: null },
    rango: { type: String, default: "" },

    // 🔹 NUEVOS CAMPOS (VACÍOS POR DEFECTO)
    direccion: { type: String, default: "" },
    fechaNacimiento: { type: Date, default: null },
    fotoPerfil: { type: String, default: "" },
    misiones: { type: Array, default: [] },
    puntos: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },
    casosResueltos: { type: Number, default: 0 },
    medallas: [],

  },
  {
    collection: "policias",
    timestamps: true,
  }
);

export const Policia = mongoose.model("policias", policiaSchema);
