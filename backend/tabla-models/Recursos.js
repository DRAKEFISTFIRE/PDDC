import mongoose from "mongoose";

const recursoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  tipo: { type: String, enum: ["Vehiculo", "Laboratorio", "EquipoVigilancia", "Tecnologia", "Arma", "Uniforme"], required: true },
  descripcion: String,
  seccion: { type: String }, // ex: "Forense", "SWAT", "Inteligencia"
  disponible: { type: Boolean, default: true },
  asignadoA: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  fechaAdquisicion: Date,
  mantenimiento: [
    {
      fecha: Date,
      descripcion: String,
    }
  ]
}, { timestamps: true });

export const Recurso = mongoose.model("Recurso", recursoSchema);
