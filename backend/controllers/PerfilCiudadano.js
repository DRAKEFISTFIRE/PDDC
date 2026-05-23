import Ciudadano from "../tabla-models/UsuariCiutada.js";
import fs from "fs";
import path from "path";

// GET usuario por ID
export const getCiudadano = async (req, res) => {
  try {
    const ciudadano = await Ciudadano.findById(req.params.id);
    if (!ciudadano) return res.status(404).json({ message: "Usuario no encontrado" });

    // Convertir fechaNacimiento a string ISO para frontend
    const ciudadanoData = ciudadano.toObject();
    if (ciudadanoData.fechaNacimiento) {
      ciudadanoData.fechaNacimiento = ciudadanoData.fechaNacimiento.toISOString().split("T")[0];
    }

    res.json(ciudadanoData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener usuario" });
  }
};

// PUT actualizar usuario
export const updateCiudadano = async (req, res) => {
  try {
    const ciudadano = await Ciudadano.findById(req.params.id);
    if (!ciudadano) return res.status(404).json({ message: "Usuario no encontrado" });

    const fields = ["nombre","apellido","correo","dni","telefono","direccion","fechaNacimiento"];
    fields.forEach(f => {
      if (req.body[f] !== undefined) {
        ciudadano[f] = f === "fechaNacimiento" ? new Date(req.body[f]) : req.body[f];
      }
    });

    if (req.file) {
      // eliminar foto anterior si no es default
      if (ciudadano.fotoPerfil && ciudadano.fotoPerfil !== "images/default-profile.png") {
        const oldPath = path.join("backend/uploads", path.basename(ciudadano.fotoPerfil));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      ciudadano.fotoPerfil = `/uploads/${req.file.filename}`;
    }

    await ciudadano.save();

    const ciudadanoData = ciudadano.toObject();
    if (ciudadanoData.fechaNacimiento) {
      ciudadanoData.fechaNacimiento = ciudadanoData.fechaNacimiento.toISOString().split("T")[0];
    }

    res.json(ciudadanoData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar usuario" });
  }
};
