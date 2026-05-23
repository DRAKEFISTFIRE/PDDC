import express from "express";
import {
  justificarCompra,
  getProductoById,
  getProductos,
  ComprarProducto,
  getUsuario
} from "../controllers/TiendaController.js";

const router = express.Router();

// Rutas GET
router.get("/usuario", getUsuario);          // GET /api/tienda/usuario
router.get("/", getProductos);               // GET /api/tienda
router.get("/:id", getProductoById);        // GET /api/tienda/:id

// Rutas POST
router.post("/comprar", ComprarProducto);   // POST /api/tienda/comprar
router.post("/justificar", justificarCompra); // POST /api/tienda/justificar


// Escanear QR (solo marca como escaneado)
router.post("/qr/scan", async (req, res) => {
  const { token } = req.body;
  const producto = await Tienda.findOne({ qr_token: token });
  if (!producto) return res.status(404).json({ message: "QR no válido" });

  if (!producto.qr_escaneado) {
    producto.qr_escaneado = true;
    producto.qr_fecha_escaneo = new Date();
    await producto.save();
  }

  res.json({ message: "QR escaneado correctamente" });
});

// Consultar estado del QR
router.get("/qr/estado/:token", async (req, res) => {
  const producto = await Tienda.findOne({ qr_token: req.params.token });
  res.json({ escaneado: producto?.qr_escaneado ?? false });
});


export default router;
