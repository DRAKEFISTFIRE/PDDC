import nodemailer from "nodemailer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// El request ha de passar per multer abans
export const sendPoliceForm = async (req, res) => {
  try {
    const { name, badge, rank, unit, years, email, message } = req.body;

    if (!name || !badge || !rank || !unit || !years || !email) {
      return res.status(400).json({ message: "Falten camps obligatoris" });
    }

    // Nodemailer
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const attachments = [];

    // Adjuntar fitxers enviats amb multer
    if (req.files?.dniPhoto?.[0]) {
      attachments.push({
        filename: req.files.dniPhoto[0].originalname,
        content: req.files.dniPhoto[0].buffer,
      });
    }

    if (req.files?.badgePhoto?.[0]) {
      attachments.push({
        filename: req.files.badgePhoto[0].originalname,
        content: req.files.badgePhoto[0].buffer,
      });
    }

    // Logo
    const logoPath = path.join(__dirname, "../../frontend/public/images/logoPDDC.png");
    attachments.push({ filename: "logoPDDC.png", path: logoPath, cid: "logoPDDC" });

    // Mail
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: "aniolrodriguez2005@gmail.com",
      subject: `Nova sol·licitud policial: ${name}`,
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
            <img src="cid:logoPDDC" alt="Logo PDDC" style="width: 200px; margin-bottom: 30px; filter: brightness(1.3);" />
            <h1 style="color: #00bfff; text-shadow: 0 0 12px rgba(0,191,255,0.5); font-size: 2rem; font-weight: 800; margin-bottom: 20px;">
              Nova sol·licitud policial!
            </h1>
            <p style="font-size: 1rem; margin-bottom: 20px;">S'ha rebut una nova sol·licitud de registre policial.</p>
            <p style="text-align: left; font-size: 1rem;"><strong>Nom complet:</strong> ${name}</p>
            <p style="text-align: left; font-size: 1rem;"><strong>Número de placa:</strong> ${badge}</p>
            <p style="text-align: left; font-size: 1rem;"><strong>Rang:</strong> ${rank}</p>
            <p style="text-align: left; font-size: 1rem;"><strong>Unitat Assignada:</strong> ${unit}</p>
            <p style="text-align: left; font-size: 1rem;"><strong>Anys de servei:</strong> ${years}</p>
            <p style="text-align: left; font-size: 1rem;"><strong>Correu institucional:</strong> ${email}</p>
            <p style="text-align: left; font-size: 1rem; margin-bottom: 30px;"><strong>Missatge:</strong> ${message || "Cap missatge"}</p>
            <p style="margin-top: 30px; font-size: 0.85rem; color: #cccccc;">Equip PDDC 🚀</p>
          </div>
        </div>
      `,
      attachments,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email enviat:", info.response);
    res.status(200).json({ message: "Formulari enviat correctament" });

  } catch (err) {
    console.error("Error intern del servidor:", err);
    res.status(500).json({ message: "Error intern del servidor" });
  }
};
