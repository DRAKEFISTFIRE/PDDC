import crypto from "crypto";
import nodemailer from "nodemailer";
import Ciudadano from "../tabla-models/UsuariCiutada.js";
import Policia from "../tabla-models/Policia.js";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
const rutaAleatoria = crypto.randomBytes(8).toString("hex");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Map temporal en memòria per guardar codis i rutes
const temporalMap = new Map();

export const generarURLyCodigo = async (req, res) => {
  try {
    const { email } = req.body;

    // Buscar usuario en ambas colecciones
    const user = await Ciudadano.findOne({ correo: email }) || await Policia.findOne({ correo: email });
    if (!user) return res.status(404).json({ message: "Correo no encontrado" });

    // Generar código y ruta aleatoria
    const codigo = (Math.floor(100000 + Math.random() * 900000)).toString();
    const rutaAleatoria = crypto.randomBytes(8).toString("hex"); // ruta temporal aleatoria
    const expire = Date.now() + 5 * 60 * 1000; // 5 minutos

    // Guardar temporalment en memòria
    temporalMap.set(email, { codigo, rutaAleatoria, expire });

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const logoPath = path.join(__dirname, "../../frontend/public/images/logoPDDC.png");

    const mailOptions = {
      from: `"PDDC" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Recuperación de contraseña PDDC",
      html: `
        <div style="
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #ffffff;
            background: radial-gradient(circle at center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.95) 100%), #2491ff;
            width: 100%;
            padding: 40px;
            text-align: center;
            ">
            <div style="
                max-width: 600px;
                margin: 0 auto;
                background: linear-gradient(145deg, #000000, #0a0a0a);
                padding: 40px 30px;
                border-radius: 20px;
                border: 2px solid #00bfff;
                box-shadow: 0 15px 40px rgba(0,0,0,0.8), 0 0 10px rgba(0,191,255,0.3);
            ">
                <img src="cid:logoPDDC" alt="Logo PDDC" style="width: 150px; margin-bottom: 30px; filter: brightness(1.3);" />
                <h1 style="color: #00bfff; text-shadow: 0 0 12px rgba(0,191,255,0.5); font-size: 2rem; font-weight: 800; margin-bottom: 20px;">
                Recuperación de contraseña
                </h1>
                <p style="font-size: 1rem; margin-bottom: 20px;">Tu código de verificación es: <strong>${codigo}</strong></p>
                <p style="margin-bottom: 30px;">
                <a href="http://localhost:3000/${rutaAleatoria}" style="
                    color: #00bfff;
                    text-decoration: none;
                    font-weight: 600;
                ">Haz clic aquí para cambiar tu contraseña</a>
                </p>
                <p style="margin-top: 30px; font-size: 0.85rem; color: #cccccc;">Equipo PDDC 🚀</p>
            </div>
            </div>

      `,
      attachments: [
        { filename: "logoPDDC.png", path: logoPath, cid: "logoPDDC" }
      ]
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: "Correo enviado correctamente", ruta: `/${rutaAleatoria}` });
  } catch (err) {
    console.error("Error enviando correo:", err);
    res.status(500).json({ message: "No se pudo enviar el correo" });
  }
};

export const verificarCodigo = async (req, res) => {
  try {
    const { email, codigo, nuevaPass } = req.body;

    const registro = temporalMap.get(email);
    if (!registro) return res.status(400).json({ message: "Código incorrecto" });
    if (registro.expire < Date.now()) return res.status(400).json({ message: "Código expirado" });
    if (registro.codigo !== codigo) return res.status(400).json({ message: "Código incorrecto" });

    const user = await Ciudadano.findOne({ correo: email }) || await Policia.findOne({ correo: email });
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(nuevaPass, salt);
    await user.save();

    // Borrar el registro temporal
    temporalMap.delete(email);

    // Enviar mensaje y URL de redirección
    res.json({ 
      message: "Contraseña cambiada correctamente",
      redirect: "http://localhost:3000/"
    });
  } catch (err) {
    console.error("Error verificar código:", err);
    res.status(500).json({ message: "No se pudo cambiar la contraseña" });
  }
};
