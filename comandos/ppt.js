import { config } from '../config.js';
import { guardarDB, obtenerUsuario } from '../database/db.js';
import { aleatorio } from '../utils/helpers.js';

// !ppt — Piedra, papel o tijera contra el bot
export default {
  name: 'ppt',
  aliases: [],
  description: 'Juega piedra, papel o tijera contra el bot.',
  async execute({ args, senderId, pushName, reply }) {
    const eleccion = (args[0] || '').toLowerCase();
    const nombres = { piedra: '🪨 Piedra', papel: '📄 Papel', tijera: '✂️ Tijera' };

    if (!nombres[eleccion]) {
      return reply(`❌ Uso correcto: *${config.prefix}ppt <piedra|papel|tijera>*`);
    }

    const bot = aleatorio(['piedra', 'papel', 'tijera']);
    const usuario = obtenerUsuario(senderId, pushName);

    let resultado = '';
    if (eleccion === bot) {
      resultado = '🤝 *¡Empate!* Nadie gana ni pierde.';
    } else if (
      (eleccion === 'piedra' && bot === 'tijera') ||
      (eleccion === 'papel' && bot === 'piedra') ||
      (eleccion === 'tijera' && bot === 'papel')
    ) {
      usuario.monedas += 25;
      guardarDB();
      resultado = `🎉 *¡Ganaste!* +25 ${config.monedaSimbolo} ${config.monedaNombre}`;
    } else {
      resultado = '😢 *Perdiste.* ¡Vuelve a intentarlo!';
    }

    return reply(
      `🎮 *Piedra, Papel o Tijera*\n` +
        `Tú: ${nombres[eleccion]}\n` +
        `Bot: ${nombres[bot]}\n\n` +
        `${resultado}`
    );
  },
};
