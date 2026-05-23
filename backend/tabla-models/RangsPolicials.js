import mongoose from "mongoose";

const rangoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  nivel: { type: Number, required: true },
  requisitosXP: { type: Number, default: 0 },
  descripcion: String,
}, { timestamps: true });

export const Rango = mongoose.model("Rango", rangoSchema);
