import mongoose from "mongoose";

const policiaSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  correo: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  dni: { type: String, required: true, unique: true },
  badge: { type: String, required: true, unique: true },
  rank: { type: String, enum: ["agent", "caporal", "sergent", "inspector", "subinspector", "comissari"], required: true },
  unit: { type: String, required: true },
  years: { type: Number, required: true, min: 0 },

  // Imatges
  dniPhoto: { type: String },    // URL o Base64 de la foto del DNI
  badgePhoto: { type: String },  // URL o Base64 de la foto de la placa

  // Casos que el policia està gestionant
  casos: [
    {
      tipo: { type: String, enum: ["Robo", "Fraude", "Acoso", "Otro"] },
      descripcion: String,
      fecha: { type: Date, default: Date.now },
      estado: { type: String, enum: ["Pendiente", "Investigando", "Resuelto"], default: "Pendiente" },
      casoRelacionado: { type: mongoose.Schema.Types.ObjectId, ref: "Caso" }
    }
  ],

  // Noves propietats
  notificaciones: [
    {
      mensaje: String,
      fecha: { type: Date, default: Date.now },
      leido: { type: Boolean, default: false }
    }
  ],
  titulos: [String],
  racha: { type: Number, default: 0 },
  nivel: { type: Number, default: 1 }
}, { timestamps: true });

export const Policia = mongoose.model("Policia", policiaSchema);
export default Policia;