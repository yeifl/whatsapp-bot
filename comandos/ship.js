import { config } from '../config.js';
import { obtenerMencionados, obtenerNumeroJid } from '../utils/helpers.js';

// !ship @user1 @user2 — Calcula compatibilidad amorosa con porcentaje y frase divertida
export default {
  name: 'ship',
  aliases: [],
  description: 'Calcula la compatibilidad amorosa entre dos usuarios.',
  async execute({ msg, senderId, reply }) {
    const mencionados = obtenerMencionados(msg);
    let user1 = senderId;
    let user2 = mencionados[0];

    if (mencionados.length >= 2) {
      user1 = mencionados[0];
      user2 = mencionados[1];
    }

    if (!user2) {
      return reply(`❌ Etiqueta a una o dos personas.\nEjemplo: *${config.prefix}ship @user1 @user2*`);
    }

    const porcentaje = Math.floor(Math.random() * 101);
    const llenos = Math.round(porcentaje / 20);
    const corazones = '❤️'.repeat(llenos) + '🤍'.repeat(5 - llenos);

    let frase = 'Mejor quédense como conocidos y pidan pizza 😅.';
    if (porcentaje >= 90) frase = '¡Boda confirmada! Alguien traiga los anillos 💍🔥.';
    else if (porcentaje >= 75) frase = '¡Química nivel anime romántico! 😍✨';
    else if (porcentaje >= 50) frase = 'Hay potencial, solo falta invitar un café ☕😉.';
    else if (porcentaje >= 25) frase = 'Difícil, pero nada es imposible con memes 😂.';
    else frase = 'Ni el algoritmo los junta, huyan en paz 🏃‍♂️💨.';

    return reply(
      `💘 *MEDIDOR DE AMOR*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `@${obtenerNumeroJid(user1)} 💕 @${obtenerNumeroJid(user2)}\n` +
        `Compatibilidad: *${porcentaje}%* ${corazones}\n` +
        `_${frase}_`,
      [user1, user2]
    );
  },
};
