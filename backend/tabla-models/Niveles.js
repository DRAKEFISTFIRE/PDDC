import mongoose from "mongoose";

const nivelMapaSchema = new mongoose.Schema({
  nivel: { type: Number, required: true, unique: true }, 

  mapa: { type: Number, required: true }, 
  xp: { type: Number, required: true }, 
  puntos: { type: Number, default: 0 }, 
  titulo: { type: String, required: true },
  medalla: { type: String },
  descripcion: { type: String }, 

  dificultad: { 
    type: String, 
    enum: ["baja", "media", "alta", "extrema"], 
    default: "baja" 
  },

  enemigos: [String],

  activo: { type: Boolean, default: true },
  completado: { type: Boolean, default: false }

}, { timestamps: true });

export const NivelMapa = mongoose.model("niveles", nivelMapaSchema);
export default NivelMapa;