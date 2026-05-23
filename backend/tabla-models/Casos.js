import mongoose from "mongoose";

const casoSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  descripcion: String,
  tipo: { 
    type: String, 
    enum: ["Robo", "Desaparicion", "Fraude", "DelitoComplejo"], 
    required: true 
  },
  prioridad: { type: String, enum: ["Baja", "Media", "Alta"], default: "Media" },
  fechaCreacion: { type: Date, default: Date.now },
  asignadoA: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  ip: { type: String, default: "" }, 
  estado: { type: String, enum: ["Pendiente", "EnProgreso", "Resuelto", "Archivado"], default: "Pendiente" },
  ubicacion: String,
  geoData: {
    lat: Number,
    lng: Number,
    accuracy: Number,
    altitude: Number,
    altitudeAccuracy: Number,
    heading: Number,
    speed: Number,
  },
  sospechosos: [
    {
      nombre: String,
      dni: String,
      antecedentes: String,
    },
  ],
  victimas: [
    {
      nombre: String,
      dni: String,
    },
  ],
  evidencias: [
    {
      tipo: { type: String, enum: ["Foto", "Documento", "Video", "Nota"] },
      descripcion: String,
      url: String,
      fecha: Date,
    },
  ],
  historial: [
    {
      accion: String,
      usuario: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      fecha: Date,
      detalles: String,
    }
  ],
  audio: String, // nombre del archivo de audio si se graba
  creador: { type: mongoose.Schema.Types.ObjectId, ref: "Ciudadano", required: true },
},
{ timestamps: true });

export const Caso = mongoose.model("Caso", casoSchema);
