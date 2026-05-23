// backend/utils/nivelUsuario.js
import { actualizarLogros } from "./Logros.js";

/**
 * Calcula el nivell d'un usuari segons l'XP acumulat
 * i suma XP.
 *
 * @param {Object} usuario - Objecte usuari de MongoDB
 * @param {number} xpGanado - XP que es vol afegir
 * @returns {Object} - Usuari amb xp i nivell actualitzats
 */
export const actualizarNivel = (usuario, xpGanado) => {
  if (!usuario) return null;

  usuario.xp = usuario.xp || 0;
  usuario.nivel = usuario.nivel || 1;

  usuario.xp += xpGanado;

  let nivel = 1;
  let umbral = 60;
  let acumulado = 0;

  while (usuario.xp >= acumulado + umbral) {
    acumulado += umbral;
    nivel++;
    umbral += 60;
  }

  usuario.nivel = nivel;
  usuario.xpNivelActual = usuario.xp - acumulado;
  usuario.xpSiguienteNivel = umbral;
  // si el usuario es policia tendra que desbloquear el quadruple de xp para subir de nivel
  if (usuario.rol === "policia") {
    usuario.xpSiguienteNivel *= 4;
    if (usuario._id) {
      actualizarLogros(usuario._id);
  }
  }
  return usuario;
};
