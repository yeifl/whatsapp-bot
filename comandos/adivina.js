import { config } from '../config.js';
import { adivinasActivos } from '../juegos/estado.js';

// !adivina — El bot piensa un número del 1 al 100 y el grupo debe adivinarlo
export default {
  name: 'adivina',
  aliases: [],
  description: 'El bot piensa un número del 1 al 100 para que el grupo lo adivine.',
  async execute({ chatId, reply }) {
    if (adivinasActivos.has(chatId)) {
      return reply('⚠️ Ya hay un juego de *!adivina* activo. ¡Escribe un número del *1 al 100* en el chat!');
    }

    const numeroSecreto = Math.floor(Math.random() * 100) + 1;
    adivinasActivos.set(chatId, {
      numero: numeroSecreto,
      intentos: 0,
      expiraEn: Date.now() + 5 * 60 * 1000, // 5 min máximo
    });

    return reply(
      `🔢 *¡ADIVINA EL NÚMERO!*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `Estoy pensando en un número secreto del *1 al 100*.\n` +
        `🏆 Premio: *60 ${config.monedaSimbolo} ${config.monedaNombre}* al primero que acierte.\n\n` +
        `💡 _Escribe números directamente en el chat y te diré si es más alto o más bajo._`
    );
  },
};
