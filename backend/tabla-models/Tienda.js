import mongoose from "mongoose";

const TiendaSchema = new mongoose.Schema({
  id_codigo: { type: String, required: true, unique: true },
  titulo: { type: String, required: true },
  descripcion: String,
  tipo: { 
    type: String, 
    enum: ["Fiestas", "Conciertos", "Bares, Restaurantes o Hosteleria", "Otros"], 
    required: true 
  },
  fechaCreacion: { type: Date, default: Date.now },
  precio: { type: Number, required: true },
  fotoProducto: { type: String, default: "images/default-product.png" },
  stock: { type: Number, default: 0 },
  valoracion: { type: Number, default: 0 },

  // 🔽 CAMPOS QR
  qr_token: { type: String, default: null },
  qr_escaneado: { type: Boolean, default: false },
  qr_fecha_escaneo: { type: Date, default: null }

}, {
  timestamps: true,
  collection: "Tienda"
});

export const Tienda = mongoose.model("Tienda", TiendaSchema);
