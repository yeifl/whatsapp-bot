import { VERDADES } from '../juegos/verdad_reto.js';
import { aleatorio, obtenerNumeroJid } from '../utils/helpers.js';

// !verdad — Pregunta aleatoria de Verdad (+100 opciones)
export default {
  name: 'verdad',
  aliases: [],
  description: 'Entrega una pregunta aleatoria de Verdad.',
  async execute({ senderId, reply }) {
    const pregunta = aleatorio(VERDADES);
    return reply(
      `🤫 *VERDAD para @${obtenerNumeroJid(senderId)}*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `${pregunta}`,
      [senderId]
    );
  },
};
