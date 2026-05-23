// models/cotxe.js
import mongoose from "mongoose";

const MARCAS_COTXE = [
  "Audi",
  "BMW",
  "Mercedes",
  "Volkswagen",
  "Toyota",
  "Honda",
  "Ford",
  "Seat",
  "Peugeot",
  "Renault",
  "Tesla",
  "Porsche",
  "Ferrari",
  "Lamborghini"
];

const CotxeSchema = new mongoose.Schema(
  {
    // 🔗 PROPIETARIO
    usuariCiutada: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UsuariCiutada",
      required: true,
    },

    // 🔽 SELECT DE MARCA
    marca: {
      type: String,
      enum: MARCAS_COTXE,
      required: true,
    },

    modelo: {
      type: String,
      required: true,
    },

    matricula: {
      type: String,
      required: true,
      unique: true,
    },

    color: {
      type: String,
      default: "",
    },

    any: {
      type: Number,
    },

    // 🖼️ IMAGEN DEL COCHE (DESDE API)
    imagenUrl: {
      type: String,
      default: "",
    },

    robado: {
      type: Boolean,
      default: false,
    },

    multas: {
      type: [String],
      default: [],
    },
  },
  {
    collection: "cotxes",
    timestamps: true,
  }
);

export const Cotxe = mongoose.model("Cotxe", CotxeSchema);
export { MARCAS_COTXE };
