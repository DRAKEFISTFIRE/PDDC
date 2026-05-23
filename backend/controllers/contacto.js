import nodemailer from "nodemailer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const EnviarContacto = async (req, res) => {
  try {
    const { dni, telefono, correo, tipo, mensaje } = req.body;

    if (!dni || !correo || !mensaje) {
      return res.status(400).json({ message: "Faltan campos obligatorios." });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      debug: true,
      logger: true,
    });

    const logoPath = path.join(__dirname, "../../frontend/public/images/logoPDDC.png");

    const mailOptions = {
      from: `"PDDC Contacto" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_ALIAS,
      subject: `Nuevo contacto: ${tipo}`,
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
      <h2 style="color: #00bfff; text-shadow: 0 0 12px rgba(0,191,255,0.5); font-size: 2rem; font-weight: 800; margin-bottom: 20px;">
        Nuevo mensaje de contacto
      </h2>
      <p style="font-size: 1rem; margin-bottom: 10px;"><strong>DNI:</strong> ${dni}</p>
      <p style="font-size: 1rem; margin-bottom: 10px;"><strong>Teléfono:</strong> ${telefono || "No proporcionado"}</p>
      <p style="font-size: 1rem; margin-bottom: 10px;"><strong>Correo:</strong> ${correo}</p>
      <p style="font-size: 1rem; margin-bottom: 10px;"><strong>Tipo:</strong> ${tipo}</p>
      <p style="font-size: 1rem; margin-bottom: 20px;"><strong>Mensaje:</strong><br>${mensaje}</p>
      <p style="margin-top: 30px; font-size: 0.85rem; color: #cccccc;">Equipo PDDC 🚀</p>
  </div>
</div>
      `,
      attachments: [
        { filename: "logoPDDC.png", path: logoPath, cid: "logoPDDC" }
      ],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Correo enviado:", info.messageId);

    res.status(200).json({ message: "Correo enviado correctamente." });
  } catch (err) {
    console.error("Error enviando correo de contacto:", err);
    res.status(500).json({ message: "No se pudo enviar el correo" });
  }
};
