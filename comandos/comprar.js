import { config, tiendaItems } from '../config.js';
import { guardarDB, obtenerUsuario } from '../database/db.js';
import { formatearNumero } from '../utils/helpers.js';

// !comprar <id> — Compra o equipa un título/rol ficticio de !tienda
export default {
  name: 'comprar',
  aliases: ['buy'],
  description: 'Compra o equipa un título de la tienda.',
  async execute({ args, senderId, pushName, reply }) {
    const id = (args[0] || '').toLowerCase();
    const item = tiendaItems.find((i) => i.id === id);

    if (!item) {
      return reply(`❌ Ese artículo no existe. Revisa los IDs en *${config.prefix}tienda*.`);
    }

    const usuario = obtenerUsuario(senderId, pushName);
    if (!Array.isArray(usuario.titulos)) usuario.titulos = [];

    // Si ya lo compró, simplemente lo equipa en !perfil
    if (usuario.titulos.includes(item.id)) {
      usuario.tituloActivo = item.id;
      guardarDB();
      return reply(`🏷️ Equipaste tu título *${item.nombre}*. ¡Revisa tu *${config.prefix}perfil*!`);
    }

    if (usuario.monedas < item.precio) {
      return reply(
        `❌ Necesitas *${formatearNumero(item.precio)} ${config.monedaSimbolo}* y tienes *${formatearNumero(usuario.monedas)} ${config.monedaSimbolo}*.`
      );
    }

    usuario.monedas -= item.precio;
    usuario.titulos.push(item.id);
    usuario.tituloActivo = item.id;
    guardarDB();

    return reply(
      `✅ *¡COMPRA REALIZADA!*\n` +
        `Obtuviste y equipaste el rol: *${item.nombre}*\n` +
        `Saldo restante: *${formatearNumero(usuario.monedas)} ${config.monedaSimbolo}*`
    );
  },
};
