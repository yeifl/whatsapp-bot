import { guardarDB, obtenerUsuario } from '../database/db.js';
import { ejecutarAccion } from '../utils/action.js';

// !divorciarse @usuario — Se divorcia en broma y limpia la pareja del perfil
export default {
  name: 'divorciarse',
  description: 'Se divorcia en broma y limpia el estado civil del perfil.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'cry', otaku: 'cry', nekos: 'slap' },
      texto: (autor, objetivo) => `💔 *DRAMA TOTAL:* ${autor} se divorció de ${objetivo} y firmó los papeles 📄😭`,
      efectoExtra: ({ senderId, targetJid }) => {
        const u1 = obtenerUsuario(senderId);
        const parejaActual = u1.pareja;
        if (parejaActual) {
          const u2 = obtenerUsuario(parejaActual);
          if (u2.pareja === senderId) u2.pareja = null;
          u1.pareja = null;
          guardarDB();
          return '📝 _Ahora ambos vuelven a estar solteros en !perfil._';
        }
        if (targetJid && targetJid !== senderId) {
          return '';
        }
        return '';
      },
    });
  },
};
