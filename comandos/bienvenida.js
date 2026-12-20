import { config } from '../config.js';
import { guardarDB, obtenerGrupo } from '../database/db.js';

// !bienvenida on/off — Activa o desactiva el mensaje de bienvenida con foto
export default {
  name: 'bienvenida',
  aliases: [],
  description: 'Activa o desactiva la bienvenida con foto en el grupo.',
  groupOnly: true,
  adminOnly: true,
  async execute({ chatId, args, reply }) {
    const opcion = (args[0] || '').toLowerCase();
    const grupo = obtenerGrupo(chatId);

    if (opcion === 'on') {
      grupo.bienvenida = true;
      guardarDB();
      return reply('✅ *Bienvenida ACTIVADA.* Enviaré un mensaje con foto cada vez que entre alguien nuevo.');
    }

    if (opcion === 'off') {
      grupo.bienvenida = false;
      guardarDB();
      return reply('🔕 *Bienvenida DESACTIVADA.*');
    }

    return reply(
      `ℹ️ Estado actual de bienvenida: *${grupo.bienvenida ? 'ACTIVADA' : 'DESACTIVADA'}*\n` +
        `Uso: *${config.prefix}bienvenida on* o *${config.prefix}bienvenida off*`
    );
  },
};
