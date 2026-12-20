import { RETOS } from '../juegos/verdad_reto.js';
import { aleatorio, obtenerNumeroJid } from '../utils/helpers.js';

// !reto — Reto aleatorio divertido (+100 opciones)
export default {
  name: 'reto',
  aliases: [],
  description: 'Entrega un reto aleatorio divertido.',
  async execute({ senderId, reply }) {
    const reto = aleatorio(RETOS);
    return reply(
      `🔥 *RETO para @${obtenerNumeroJid(senderId)}*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `${reto}`,
      [senderId]
    );
  },
};
