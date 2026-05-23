import { Caso } from "../tabla-models/Casos.js";
import { Policia } from "../tabla-models/UsuariPolicia.js";



export const repartirCasosGlobal = async () => {
  const policias = await Policia.find();
  const casos = await Caso.find({});

  if (!policias.length || !casos.length) return;

  let index = 0;

  for (const caso of casos) {
    const policia = policias[index % policias.length];

    if (!policia.casos.includes(caso._id)) {
      policia.casos.push(caso._id);
      await policia.save();

      caso.asignadoA.push(policia._id);
      await caso.save();
    }

    index++;
  }

  return { msg: "Casos repartidos entre policías" };
};