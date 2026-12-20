import { PIROPOS } from '../juegos/frases.js';
import { aleatorio, obtenerMencionados, obtenerNumeroJid } from '../utils/helpers.js';

// !piropo @usuario — Dedica un piropo divertido
export default {
  name: 'piropo',
  aliases: [],
  description: 'Le dedica un piropo divertido a un usuario.',
  async execute({ msg, senderId, reply }) {
    const mencionados = obtenerMencionados(msg);
    const objetivo = mencionados[0] || senderId;
    const piropo = aleatorio(PIROPOS);

    return reply(
      `🌹 *PIROPO para @${obtenerNumeroJid(objetivo)}:*\n"${piropo}"`,
      [objetivo]
    );
  },
};
