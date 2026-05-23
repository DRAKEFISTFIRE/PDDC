import { Policia } from "../tabla-models/UsuariPolicia.js";


export const setPatrullasActivas = async (req, res) => {
  try {
    const policias = await Policia.find({
      horaentrada: { $ne: null }
    }).select("nombre badge fotoPerfil horaentrada horasalida");

    const activos = policias.filter((p) => {
      if (!p.horaentrada) return false;

      const entrada = new Date(p.horaentrada);

      const horaMadrid = new Date(
        entrada.toLocaleString("en-US", { timeZone: "Europe/Madrid" })
      ).getHours();

      const noHaSalido =
        !p.horasalida ||
        p.horasalida === null ||
        p.horasalida === "" ||
        p.horasalida === "null";

      return horaMadrid < 9 && noHaSalido;
    });

    console.log("RAW POLICIAS:", policias.length);
    console.log("ACTIVOS:", activos.length);

    res.json({
      total: activos.length,
      policias: activos
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error del servidor" });
  }
};