import mongoose from "mongoose";

const formularioNaixementSchema = new mongoose.Schema({
  nomFill: { type: String, default: "" },
  cognomsFill: { type: String, default: "" },
  dataNaixement: { type: Date, default: null },
  llocNaixement: { type: String, default: "" },
  sexe: { type: String, enum: ["Home", "Dona", "Altres"], default: "" },
  nomPare: { type: String, default: "" },
  nomMare: { type: String, default: "" },
  hospital: { type: String, default: "" },
  observacions: { type: String, default: "" },
  estat: { type: String, enum: ["pendent", "aprovat", "rebutjat"], default: "pendent" },
  creatEl: { type: Date, default: Date.now }
}, { _id: false });
  const denunciaEnviadaSchema = new mongoose.Schema({
  nombreDenunciante: String,
  dniDenunciante: String,
  nombreDenunciado: String,
  dniDenunciado: String,
  tipo: { type: String, default: "General" },
  descripcion: String,
  fecha: { type: Date, default: Date.now },
  estado: {
    type: String,
    enum: ["Pendiente", "Investigando", "Cerrada"],
    default: "Pendiente"
  },
  destinatario: { type: String, default: "Policía" },
  casoRelacionado: { type: mongoose.Schema.Types.ObjectId, ref: "Caso", default: null },
  creatEl: { type: Date, default: Date.now }
}, { _id: false });
const formularioDNISchema = new mongoose.Schema({
  tipusTramit: { type: String, enum: ["Nova expedició", "Renovació", "Pèrdua", "Robatori"], default: "" },
  motiu: { type: String, default: "" },
  citaPrevia: { type: Boolean, default: false },
  oficina: { type: String, default: "" },
  dataCita: { type: Date, default: null },
  documentacioAportada: { type: [String], default: [] },
  estat: { type: String, enum: ["pendent", "en procés", "finalitzat", "rebutjat"], default: "pendent" },
  creatEl: { type: Date, default: Date.now }
}, { _id: false });

const formularioEmpadronamentSchema = new mongoose.Schema({
  adreca: { type: String, default: "" },
  municipi: { type: String, default: "" },
  codiPostal: { type: String, default: "" },
  tipusHabitatge: { type: String, enum: ["Lloguer", "Propietat", "Cessió"], default: "" },
  dataAlta: { type: Date, default: null },
  personesEmpadronades: { type: Number, default: 0 },
  documentacio: { type: [String], default: [] },
  estat: { type: String, enum: ["pendent", "aprovat", "rebutjat"], default: "pendent" },
  creatEl: { type: Date, default: Date.now }
}, { _id: false });

const formularioCanviDomiciliSchema = new mongoose.Schema({
  adrecaAntiga: { type: String, default: "" },
  adrecaNova: { type: String, default: "" },
  municipi: { type: String, default: "" },
  dataCanvi: { type: Date, default: null },
  documentacio: { type: [String], default: [] },
  estat: { type: String, enum: ["pendent", "aprovat", "rebutjat"], default: "pendent" },
  creatEl: { type: Date, default: Date.now }
}, { _id: false });

const formularioCertificatPenalsSchema = new mongoose.Schema({
  motiu: { type: String, default: "" },
  organismeSollicitant: { type: String, default: "" },
  dataSol·licitud: { type: Date, default: null },
  estat: { type: String, enum: ["pendent", "aprovat", "rebutjat"], default: "pendent" },
  creatEl: { type: Date, default: Date.now }
}, { _id: false });

const ciudadanoSchema = new mongoose.Schema({
  nombre: { type: String, default: "" },
  apellido: { type: String, default: "" },
  correo: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  dni: { type: String, unique: true, required: true },
  telefono: { type: String, default: "" },
  direccion: { type: String, default: "" },
  fechaNacimiento: { type: Date, default: null },

  // Foto de perfil
  fotoPerfil: { type: String, default: "images/default-profile.png" },

  // Historial de denuncias
  denuncias: [
    {
      tipo: { type: String, enum: ["Robo", "Fraude", "Acoso", "Otro"] },
      descripcion: String,
      fecha: { type: Date, default: Date.now },
      estado: { type: String, enum: ["Pendiente", "Investigando", "Resuelto"], default: "Pendiente" },
      casoRelacionado: { type: mongoose.Schema.Types.ObjectId, ref: "Caso" }
    }
  ],

  // Antecedentes penales
  antecedentesPenales: [
    {
      tipoDelito: String,
      fecha: Date,
      sentencia: String
    }
  ],



  
  FormularisTramit: {
    naixement: { type: [formularioNaixementSchema], default: [] },
    dni: { type: [formularioDNISchema], default: [] },
    empadronament: { type: [formularioEmpadronamentSchema], default: [] },
    canviDomicili: { type: [formularioCanviDomiciliSchema], default: [] },
    certificatPenals: { type: [formularioCertificatPenalsSchema], default: [] },
    denunciasEnviadas: { type: [denunciaEnviadaSchema], default: [] }

  },
    // 🔹 NUEVOS CAMPOS PARA PUNTOS Y XP
  puntos: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  nivel: { type: Number, default: 1 },
  misiones: { type: Array, default: [] },

}, { timestamps: true });


export const Ciudadano = mongoose.model("Ciudadano", ciudadanoSchema);
export default Ciudadano;
