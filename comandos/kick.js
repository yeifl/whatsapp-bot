import { config } from '../config.js';
import { normalizarJid, obtenerMencionados, obtenerNumeroJid } from '../utils/helpers.js';

// !kick @usuario — Expulsa a un usuario del grupo (solo admins)
export default {
  name: 'kick',
  aliases: [],
  description: 'Expulsa a un usuario del grupo (solo admins).',
  groupOnly: true,
  adminOnly: true,
  botAdminOnly: true,
  async execute({ sock, chatId, msg, botJid, botLid, reply }) {
    const mencionados = obtenerMencionados(msg);
    const objetivo = mencionados[0];

    if (!objetivo) {
      return reply(`❌ Etiqueta o responde al usuario que deseas expulsar.\nEjemplo: *${config.prefix}kick @usuario*`);
    }

    if (objetivo === normalizarJid(botJid) || objetivo === normalizarJid(botLid)) {
      return reply('😅 No puedo expulsarme a mí mismo.');
    }

    try {
      await sock.groupParticipantsUpdate(chatId, [objetivo], 'remove');
      return reply(`👢 @${obtenerNumeroJid(objetivo)} fue expulsado/a del grupo.`, [objetivo]);
    } catch (err) {
      return reply(`❌ No pude expulsar a @${obtenerNumeroJid(objetivo)}.\n_${err.message}_`, [objetivo]);
    }
  },
};
