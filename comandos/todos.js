import { normalizarJid, obtenerNumeroJid } from '../utils/helpers.js';

// !todos / !tagall — Menciona a todos los miembros del grupo con un mensaje
export default {
  name: 'todos',
  aliases: ['tagall'],
  description: 'Menciona a todos los miembros del grupo.',
  groupOnly: true,
  adminOnly: true,
  async execute({ obtenerMeta, rawArgs, reply }) {
    const meta = await obtenerMeta();
    const participantes = meta?.participants || [];
    const menciones = participantes.map((p) => normalizarJid(p.id || p.jid));

    const encabezado = rawArgs ? `📢 *${rawArgs}*\n` : '📢 *¡ATENCIÓN A TODOS!*\n';
    const lista = menciones.map((jid) => `• @${obtenerNumeroJid(jid)}`).join('\n');

    return reply(`${encabezado}━━━━━━━━━━━━━━━━━━━━\n${lista}`, menciones);
  },
};
