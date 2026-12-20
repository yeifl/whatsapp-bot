import { config } from '../config.js';
import { obtenerTodosUsuarios } from '../database/db.js';
import { formatearNumero, obtenerNumeroJid } from '../utils/helpers.js';

// !top — Ranking de los que más mensajes han enviado y más monedas tienen
export default {
  name: 'top',
  aliases: ['ranking', 'lb'],
  description: 'Muestra el ranking de mensajes enviados y monedas.',
  async execute({ reply }) {
    const usuarios = obtenerTodosUsuarios();
    if (usuarios.length === 0) {
      return reply('📊 Aún no hay datos en el ranking.');
    }

    const medallas = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

    const topMensajes = [...usuarios]
      .sort((a, b) => (b.mensajes || 0) - (a.mensajes || 0))
      .slice(0, 5);

    const topMonedas = [...usuarios]
      .sort((a, b) => (b.monedas || 0) - (a.monedas || 0))
      .slice(0, 5);

    const menciones = [...new Set([...topMensajes, ...topMonedas].map((u) => u.id))];

    const listaMsg = topMensajes
      .map((u, i) => `${medallas[i]} @${obtenerNumeroJid(u.id)} — *${formatearNumero(u.mensajes)}* msgs (Nv.${u.nivel})`)
      .join('\n');

    const listaMon = topMonedas
      .map((u, i) => `${medallas[i]} @${obtenerNumeroJid(u.id)} — *${formatearNumero(u.monedas)} ${config.monedaSimbolo}*`)
      .join('\n');

    return reply(
      `🏆 *RANKING GLOBAL — ${config.botName}*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `💬 *Más mensajes enviados:*\n${listaMsg}\n\n` +
        `${config.monedaSimbolo} *Más monedas:*\n${listaMon}`,
      menciones
    );
  },
};
