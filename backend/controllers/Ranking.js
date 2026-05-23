import { Policia } from "../tabla-models/UsuariPolicia.js";

export const getRanking = async (req, res) => {
  try {
    const ranking = await Policia.find()
      .sort({ nivel: -1, casosResueltos: -1, puntos: -1 })
      .limit(10);

    res.json(ranking);
  } catch (error) {
    res.status(500).json({ message: "Error obteniendo ranking" });
  }
};
