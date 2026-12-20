import { config } from '../config.js';
import { guardarDB, obtenerGrupo } from '../database/db.js';

// !antilink on/off — Activa o desactiva el borrado de links de otros grupos
export default {
  name: 'antilink',
  aliases: [],
  description: 'Activa o desactiva el borrado automático de links de otros grupos.',
  groupOnly: true,
  adminOnly: true,
  botAdminOnly: true,
  async execute({ chatId, args, reply }) {
    const opcion = (args[0] || '').toLowerCase();
    const grupo = obtenerGrupo(chatId);

    if (opcion === 'on') {
      grupo.antilink = true;
      guardarDB();
      return reply('🛡️ *Antilink ACTIVADO.* Borraré automáticamente los enlaces de otros grupos enviados por no-admins.');
    }

    if (opcion === 'off') {
      grupo.antilink = false;
      guardarDB();
      return reply('🔕 *Antilink DESACTIVADO.*');
    }

    return reply(
      `ℹ️ Estado actual de antilink: *${grupo.antilink ? 'ACTIVADO' : 'DESACTIVADO'}*\n` +
        `Uso: *${config.prefix}antilink on* o *${config.prefix}antilink off*`
    );
  },
};
