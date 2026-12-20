import { config, tiendaItems } from '../config.js';
import { obtenerUsuario } from '../database/db.js';
import { formatearNumero } from '../utils/helpers.js';

// !tienda — Muestra los títulos y roles ficticios que se pueden comprar con monedas
export default {
  name: 'tienda',
  aliases: ['shop'],
  description: 'Muestra los títulos y roles ficticios disponibles para comprar.',
  async execute({ senderId, pushName, reply }) {
    const usuario = obtenerUsuario(senderId, pushName);

    const lista = tiendaItems
      .map((item) => {
        const yaLoTiene = usuario.titulos?.includes(item.id);
        const estado = yaLoTiene ? '✅ *(Adquirido)*' : `— *${formatearNumero(item.precio)} ${config.monedaSimbolo}*`;
        return `• *${item.nombre}* ${estado}\n  ID: \`${item.id}\` | ${item.descripcion}`;
      })
      .join('\n\n');

    return reply(
      `🛒 *TIENDA DE ${config.botName.toUpperCase()}*\n` +
        `Tu saldo: *${formatearNumero(usuario.monedas)} ${config.monedaSimbolo}*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `${lista}\n\n` +
        `💡 _Para comprar o equipar usa:_ *${config.prefix}comprar <id>*\n` +
        `Ejemplo: *${config.prefix}comprar memero*`
    );
  },
};
