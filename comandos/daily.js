import { config } from '../config.js';
import { guardarDB, obtenerUsuario } from '../database/db.js';
import { formatearNumero, formatearTiempo } from '../utils/helpers.js';

// !daily — Reclamar 100 monedas cada 24 horas
export default {
  name: 'daily',
  aliases: ['diario'],
  description: 'Reclama 100 monedas cada 24 horas.',
  async execute({ senderId, pushName, reply }) {
    const usuario = obtenerUsuario(senderId, pushName);
    const ahora = Date.now();
    const restante = config.dailyCooldownMs - (ahora - (usuario.lastDaily || 0));

    if (restante > 0) {
      return reply(
        `⏳ Ya reclamaste tu recompensa diaria.\n` +
          `Vuelve en *${formatearTiempo(restante)}* para reclamar otras *${config.dailyMonedas} ${config.monedaSimbolo}*.`
      );
    }

    usuario.lastDaily = ahora;
    usuario.monedas += config.dailyMonedas;
    guardarDB();

    return reply(
      `🎁 *¡RECOMPENSA DIARIA RECLAMADA!*\n` +
        `Recibiste: *+${config.dailyMonedas} ${config.monedaSimbolo} ${config.monedaNombre}*\n` +
        `Saldo total: *${formatearNumero(usuario.monedas)} ${config.monedaSimbolo}*`
    );
  },
};
