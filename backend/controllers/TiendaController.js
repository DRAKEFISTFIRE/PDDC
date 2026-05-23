import mongoose from "mongoose";
import { Tienda } from "../tabla-models/Tienda.js";
import Ciudadano from "../tabla-models/UsuariCiutada.js";
import QRCode from "qrcode";
import nodemailer from "nodemailer";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



export const getProductos = async (req, res) => {
  try {
    const productos = await Tienda.find().lean(); // devuelve objetos planos
    res.json(productos); // array de productos
  } catch (error) {
    res.status(500).json({ message: "Error al obtener productos", error: error.message });
  }
};

export const getProductoById = async (req, res) => {
  try {
    const { id } = req.params; // esto será el id_codigo

    const producto = await Tienda.findOne({ id_codigo: id }).lean();
    if (!producto) return res.status(404).json({ message: "Producto no encontrado" });

    res.json(producto);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener producto", error: error.message });
  }
};


export const getUsuario = async (req, res) => {
  try {
    const usuario = await Ciudadano.findOne().lean();
    if (!usuario) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json({
      _id: usuario._id,
      puntos: usuario.puntos
    });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener usuario" });
  }
};


// compra del producto

export const ComprarProducto = async (req, res) => {
  try {
    const { id_codigo } = req.body;

    // 1️⃣ Producto por id_codigo
    const producto = await Tienda.findOne({ id_codigo });
    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    // 2️⃣ Usuario (primer usuario, como ya haces)
    const usuario = await Ciudadano.findOne();
    if (!usuario) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    // 3️⃣ Validar puntos
    if (usuario.puntos < producto.precio) {
      return res.status(400).json({ message: "No tienes suficientes puntos" });
    }

    // 4️⃣ Restar puntos
    usuario.puntos -= producto.precio;
    await usuario.save();

    // 5️⃣ Generar QR (solo ID del producto)
    const qrData = `PRODUCTO_ID:${producto.id_codigo}`;
    const qrBase64 = await QRCode.toDataURL(qrData);

    res.json({
      message: "Compra realizada",
      puntosRestantes: usuario.puntos,
      qr: qrBase64
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al realizar la compra" });
  }
};

export const justificarCompra = async (req, res) => {
  try {
    const { id_codigo, id_usuario } = req.body;

    // 1️⃣ Buscar producto por el código actual
    const producto = await Tienda.findOne({ id_codigo });
    if (!producto) return res.status(404).json({ message: "Producto no encontrado" });

    // 2️⃣ Buscar usuario
    const usuario = await Ciudadano.findById(id_usuario);
    if (!usuario) return res.status(404).json({ message: "Usuario no encontrado" });

    // 3️⃣ Generar un nuevo código y reemplazar el antiguo
    const nuevoCodigo = crypto.randomBytes(6).toString("hex").toUpperCase();
    producto.id_codigo = nuevoCodigo;
    await producto.save();

    // 4️⃣ Configurar transporte de correo
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const logoPath = path.join(__dirname, "../../frontend/public/images/logoPDDC.png");

    // 5️⃣ HTML del correo (sin mostrar QR ni código)
    const mailOptions = {
      from: `"PDDC Contacto" <${process.env.EMAIL_USER}>`,
      to: usuario.correo,
      subject: `Compra Justificada: ${producto.titulo}`,
      html: `
<div style="font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: radial-gradient(circle at center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.95) 100%), #2491ff; padding:20px 0; text-align:center; color:#fff;">
  <div style="max-width:550px; margin:0 auto; background: radial-gradient(circle at center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.95) 100%), #2491ff; border:2px solid #00bfff; padding:25px 20px; border-radius:18px; box-shadow:0 8px 20px rgba(0,0,0,0.4); text-align:center;">
    <img src="cid:logoPDDC" alt="Logo PDDC" style="width:100px; margin-bottom:15px;" />
    <h2 style="color:#00bfff; font-size:1.8rem; font-weight:800; margin-bottom:8px; text-shadow:0 0 4px rgba(0, 123, 255, 0.84);">
      Compra Justificada ✅
    </h2>
    <p style="font-size:0.95rem; color:#c5c6c7; margin-bottom:20px;">
      ¡Tu compra ha sido verificada exitosamente!
    </p>
    <div style="background: rgba(0,0,0,0.3); border:1px solid #00bfff; border-radius:12px; padding:15px; margin-bottom:15px; text-align:left; color:#fff; box-shadow:0 4px 12px rgba(0,0,0,0.3);">
      <p style="margin:6px 0;"><strong>Producto:</strong> ${producto.titulo}</p>
      <p style="margin:6px 0;"><strong>ID actualizado:</strong> ${producto.id_codigo}</p>
      <hr style="border:0; border-top:1px solid #00bfff; margin:12px 0;" />
      <p style="margin:4px 0; font-weight:600;">Datos del usuario:</p>
      <p style="margin:2px 0 2px 12px;">Nombre: ${usuario.nombre}</p>
      <p style="margin:2px 0 2px 12px;">Correo: ${usuario.correo}</p>
      <p style="margin:2px 0 2px 12px;">DNI: ${usuario.dni}</p>
    </div>
    <p style="margin-top:20px; font-size:0.82rem; color:#c5c6c7;">
      Equipo PDDC 🚀
    </p>
  </div>
</div>
      `,
      attachments: [
        { filename: "logoPDDC.png", path: logoPath, cid: "logoPDDC" }
      ],
    };

    // 6️⃣ Enviar correo
    await transporter.sendMail(mailOptions);
    console.log("Correo enviado a:", usuario.correo);

    // 7️⃣ Responder al frontend
    res.json({
      message: `Compra justificada correctamente ✅, se te informara por email de tus siguientes pasos.`
    });

  } catch (error) {
    console.error("❌ Error justificarCompra:", error);
    res.status(500).json({
      message: "Error al justificar compra",
      error: error.message,
      stack: error.stack
    });
  }
};
