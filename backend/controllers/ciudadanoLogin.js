// backend/controllers/ciudadanoController.js
import { Ciudadano } from "../tabla-models/UsuariCiutada.js";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const registerCiudadano = async (req, res) => {
  try {
    const { dni, correo, password } = req.body;

    if (!dni || !correo || !password) {
      return res.status(400).json({ message: "Falten camps obligatoris" });
    }

    const existing = await Ciudadano.findOne({ $or: [{ correo }, { dni }] });
    if (existing) return res.status(400).json({ message: "Usuari ja registrat" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevo = new Ciudadano({
      dni,
      correo,
      password: hashedPassword,
      nombre: "",
      apellido: "",
      telefono: "",
      direccion: "",
      fechaNacimiento: null,
    });

    await nuevo.save();

    // Configuració Nodemailer
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // App Password si tens 2FA
      },
    });

    const logoPath = path.join(__dirname, "../../frontend/public/images/logoPDDC.png");
    const token = jwt.sign(
      { id: nuevo._id, dni: nuevo.dni, correo: nuevo.correo },
      process.env.JWT_SECRET,
      { expiresIn: "10y" } // 10 anys
    );

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: correo,
      subject: "Benvingut a PDDC!",
      html: `
        <div style="
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #ffffff;
          background: radial-gradient(circle at center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.95) 100%), #2491ff;
          width: 100%;
          height: 100%;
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
            box-shadow: 0 15px 40px rgba(0, 0, 0, 0.8), 0 0 10px rgba(0, 191, 255, 0.3);
          ">
            <img src="cid:logoPDDC" alt="Logo PDDC" style="width: 200px; margin-bottom: 30px; filter: brightness(1.3);" />
            <h1 style="color: #00bfff; text-shadow: 0 0 12px rgba(0, 191, 255, 0.5); font-size: 2rem; font-weight: 800; margin-bottom: 20px;">Benvingut a PDDC!</h1>
            <p style="font-size: 1rem; margin-bottom: 20px;">Hola!</p>
            <p style="font-size: 1rem; margin-bottom: 30px;">El teu registre a PDDC ha estat completat amb èxit.</p>
            <button style="
              background: linear-gradient(135deg, #0b5ed7, #084bb5);
              color: #ffffff;
              font-weight: 700;
              border: none;
              border-radius: 10px;
              padding: 12px 25px;
              font-size: 1rem;
              cursor: pointer;
              box-shadow: 0 5px 15px rgba(0,0,0,0.4);
            ">Accedeix al teu compte</button>
            <p style="margin-top: 30px; font-size: 0.85rem; color: #cccccc;">Equip PDDC 🚀</p>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: "logoPDDC.png",
          path: logoPath,
          cid: "logoPDDC",
        },
      ],
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) console.error("Error enviant email:", error);
      else console.log("Email enviat:", info.response);
    });

    res.status(201).json({
      message: "Ciutadà registrat correctament",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error intern del servidor" });
  }
};
export const loginCiudadano = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const usuario = await Ciudadano.findOne({ correo });
    if (!usuario) return res.status(400).json({ message: "Usuari no trobat" });

    const isMatch = await bcrypt.compare(password, usuario.password);
    if (!isMatch) return res.status(400).json({ message: "Password incorrecte" });

    // Generar token JWT
    const token = jwt.sign(
      { id: usuario._id, dni: usuario.dni, correo: usuario.correo },
      process.env.JWT_SECRET,
      { expiresIn: "10y" }
    );

    // Retorna token i usuari amb rol
res.json({
  message: "Sessió iniciada correctament",
  token,
  user: {
    _id: usuario._id,      // <-- agregar esto
    nombre: usuario.nombre,
    apellido: usuario.apellido,
    dni: usuario.dni,
    correo: usuario.correo,
    telefono: usuario.telefono,
    direccion: usuario.direccion,
    fechaNacimiento: usuario.fechaNacimiento,
    fotoPerfil: usuario.fotoPerfil || "/default-image.png",
    rol: "Ciudadano"
  }
});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error intern del servidor" });
  }
};
