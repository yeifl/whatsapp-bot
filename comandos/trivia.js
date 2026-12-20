import { config } from '../config.js';
import { TRIVIA_PREGUNTAS } from '../juegos/trivia_data.js';
import { triviasActivas } from '../juegos/estado.js';
import { aleatorio } from '../utils/helpers.js';

const LETRAS = ['A', 'B', 'C', 'D'];

// !trivia — Pregunta de cultura general con 4 opciones, 30s para responder, premio de 50 monedas
export default {
  name: 'trivia',
  aliases: [],
  description: 'Lanza una trivia de cultura general (30 segundos, 50 monedas).',
  async execute({ sock, chatId, reply }) {
    if (triviasActivas.has(chatId)) {
      return reply('⚠️ Ya hay una trivia activa en este chat. ¡Responde *A*, *B*, *C* o *D*!');
    }

    const pregunta = aleatorio(TRIVIA_PREGUNTAS);
    const opcionesTexto = pregunta.o.map((op, i) => `*${LETRAS[i]})* ${op}`).join('\n');

    // Temporizador automático de 30 segundos
    const timer = setTimeout(async () => {
      if (!triviasActivas.has(chatId)) return;
      triviasActivas.delete(chatId);
      try {
        await sock.sendMessage(chatId, {
          text:
            `⏰ *¡SE ACABÓ EL TIEMPO!*\n` +
            `Nadie acertó. La respuesta correcta era *${LETRAS[pregunta.r]}) ${pregunta.o[pregunta.r]}*.`,
        });
      } catch {
        // ignorar si no se pudo enviar
      }
    }, 30_000);

    triviasActivas.set(chatId, {
      ...pregunta,
      intentos: 0,
      expiraEn: Date.now() + 30_000,
      timer,
    });

    return reply(
      `🧠 *¡TRIVIA DE CULTURA GENERAL!*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `${pregunta.p}\n\n` +
        `${opcionesTexto}\n\n` +
        `⏳ Tiempo: *30 segundos*\n` +
        `🏆 Premio: *50 ${config.monedaSimbolo} ${config.monedaNombre}*\n` +
        `💡 _Responde escribiendo *A*, *B*, *C* o *D* en el chat._`
    );
  },
};
