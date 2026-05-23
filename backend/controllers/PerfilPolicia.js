import { Policia } from "../tabla-models/UsuariPolicia.js";
import { actualizarLogros } from "./Logros.js";
import fs from "fs";
import path from "path";

export const getPolicia = async (req, res) => {
  try {
    const policia = await Policia.findById(req.params.id);
    if (!policia) return res.status(404).json({ message: "Policia no encontrado" });

    // ✅ Pasar el ID, no el objeto — y usar el resultado
    const logros = await actualizarLogros(req.params.id);

    const policiaData = policia.toObject();

    if (policiaData.fechaNacimiento) {
      policiaData.fechaNacimiento = policiaData.fechaNacimiento.toISOString().split("T")[0];
    }

    // ✅ Usar medallasFull y titulos del resultado de actualizarLogros
    policiaData.medallasFull = logros?.medallasFull || [];
    policiaData.titulos      = logros?.titulos      || policia.titulos || [];

    res.json(policiaData);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener policia" });
  }
};

export const updatePolicia = async (req, res) => {
  try {
    const policia = await Policia.findById(req.params.id);
    if (!policia) return res.status(404).json({ message: "Policia no encontrado" });

    const fields = ["nombre", "apellido", "correo", "dni", "telefono", "direccion", "fechaNacimiento"];
    fields.forEach(f => {
      if (req.body[f] !== undefined) {
        if (f === "fechaNacimiento") {
          const fecha = new Date(req.body[f]);
          if (!isNaN(fecha.getTime())) policia.fechaNacimiento = fecha;
        } else {
          policia[f] = req.body[f];
        }
      }
    });

    if (req.file) {
      if (policia.fotoPerfil && policia.fotoPerfil !== "images/default-profile.png") {
        const oldPath = path.join("backend/uploads", path.basename(policia.fotoPerfil));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      policia.fotoPerfil = `/uploads/${req.file.filename}`;
    }

    await policia.save();

    // ✅ Recalcular logros tras guardar y devolver medallasFull
    const logros = await actualizarLogros(req.params.id);

    const policiaData = policia.toObject();
    if (policiaData.fechaNacimiento) {
      policiaData.fechaNacimiento = policiaData.fechaNacimiento.toISOString().split("T")[0];
    }
    policiaData.medallasFull = logros?.medallasFull || [];
    policiaData.titulos      = logros?.titulos      || policia.titulos || [];

    res.json(policiaData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar policia" });
  }
};