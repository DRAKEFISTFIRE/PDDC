import { Policia } from "../tabla-models/Policia.js"; // assegura't que el model existeix
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// === LOGIN POLICIA ===
export const loginPolicia = async (req, res) => {
  try {
    const { correo, password, badge } = req.body;

    if (!correo || !password || !badge) {
      return res.status(400).json({ message: "Falten camps obligatoris" });
    }

    // Buscar policia pel correu i número de placa
    const usuario = await Policia.findOne({ correo, badge });
    if (!usuario) return res.status(404).json({ message: "Policia no trobat" });

    // Comprovar contrasenya
    const isMatch = await bcrypt.compare(password, usuario.password);
    if (!isMatch) return res.status(401).json({ message: "Password incorrecte" });

    // Generar token JWT
    const token = jwt.sign(
      { id: usuario._id, correo: usuario.correo, badge: usuario.badge },
      process.env.JWT_SECRET,
      { expiresIn: "10y" }
    );

    res.json({
      message: "Sessió policial iniciada correctament",
      token,
      user: {
        _id: usuario._id,
        nombre: usuario.nombre,
        rol: "Policia",
        correo: usuario.correo,
        badge: usuario.badge,
        rank: usuario.rank,
        nivel: usuario.nivel,
        puntos: usuario.puntos,
        fotoPerfil: usuario.fotoPerfil
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error intern del servidor" });
  }
};
