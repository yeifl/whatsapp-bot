import { VERDADES, RETOS } from '../juegos/verdad_reto.js';
import { aleatorio, normalizarJid, obtenerNumeroJid } from '../utils/helpers.js';

// !verdad_o_reto / !vdr — Elige al azar Verdad o Reto y menciona a un usuario aleatorio del grupo
export default {
  name: 'verdad_o_reto',
  aliases: ['vdr'],
  description: 'Elige Verdad o Reto al azar y menciona a un miembro del grupo.',
  groupOnly: true,
  async execute({ obtenerMeta, reply }) {
    const meta = await obtenerMeta();
    const participantes = meta?.participants || [];
    if (participantes.length === 0) {
      return reply('❌ No pude obtener la lista de participantes del grupo.');
    }

    const elegido = aleatorio(participantes);
    const jidElegido = normalizarJid(elegido.id || elegido.jid);
    const esVerdad = Math.random() < 0.5;
    const contenido = esVerdad ? aleatorio(VERDADES) : aleatorio(RETOS);
    const encabezado = esVerdad ? '🤫 *VERDAD*' : '🔥 *RETO*';

    return reply(
      `🎲 *¡VERDAD O RETO!*\n` +
        `Le tocó a: @${obtenerNumeroJid(jidElegido)}\n` +
        `Tipo: ${encabezado}\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `${contenido}`,
      [jidElegido]
    );
  },
};
