import { guardarDB, obtenerUsuario } from '../database/db.js';
import { ejecutarAccion } from '../utils/action.js';

// !casarse @usuario — Celebra una boda en broma y la guarda en el perfil
export default {
  name: 'casarse',
  description: 'Se casa en broma con otro usuario y lo guarda en el perfil.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'handhold', otaku: 'love', nekos: 'kiss' },
      texto: (autor, objetivo) => `💍 *¡QUE VIVAN LOS NOVIOS!* ${autor} se casó con ${objetivo} 🎉🥂`,
      efectoExtra: ({ senderId, targetJid, esAlBot }) => {
        if (esAlBot || senderId === targetJid) return '';
        const u1 = obtenerUsuario(senderId);
        const u2 = obtenerUsuario(targetJid);
        u1.pareja = targetJid;
        u2.pareja = senderId;
        guardarDB();
        return '✨ _Matrimonio registrado en sus perfiles (!perfil)._';
      },
    });
  },
};
