import { config } from '../config.js';
import { guardarDB, obtenerUsuario } from '../database/db.js';
import { formatearNumero } from '../utils/helpers.js';

// !apostar [cantidad] — Apuesta monedas con 50% de probabilidad de ganar
export default {
  name: 'apostar',
  aliases: ['bet'],
  description: 'Apuesta monedas con 50% de probabilidad de ganar.',
  async execute({ args, senderId, pushName, reply }) {
    const usuario = obtenerUsuario(senderId, pushName);
    const cantidad = args[0]?.toLowerCase() === 'todo' ? usuario.monedas : parseInt(args[0], 10);

    if (Number.isNaN(cantidad) || cantidad <= 0) {
      return reply(
        `❌ Indica una cantidad válida.\nEjemplo: *${config.prefix}apostar 50* (o *${config.prefix}apostar todo*)`
      );
    }

    if (cantidad > usuario.monedas) {
      return reply(
        `❌ No tienes suficientes ${config.monedaNombre}. Tu saldo actual es *${formatearNumero(usuario.monedas)} ${config.monedaSimbolo}*.`
      );
    }

    const gana = Math.random() < 0.5;
    if (gana) {
      usuario.monedas += cantidad;
      guardarDB();
      return reply(
        `🎰 *¡GANASTE LA APUESTA!*\n` +
          `Premio: *+${formatearNumero(cantidad)} ${config.monedaSimbolo}*\n` +
          `Nuevo saldo: *${formatearNumero(usuario.monedas)} ${config.monedaSimbolo}*`
      );
    } else {
      usuario.monedas -= cantidad;
      guardarDB();
      return reply(
        `💸 *PERDISTE LA APUESTA*\n` +
          `Pérdida: *-${formatearNumero(cantidad)} ${config.monedaSimbolo}*\n` +
          `Nuevo saldo: *${formatearNumero(usuario.monedas)} ${config.monedaSimbolo}*`
      );
    }
  },
};
