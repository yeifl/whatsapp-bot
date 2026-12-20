import { config } from '../config.js';
import { aleatorio } from '../utils/helpers.js';

// !8ball [pregunta] — Bola mágica que responde sí/no
export default {
  name: '8ball',
  aliases: [],
  description: 'La bola mágica responde a tu pregunta de sí o no.',
  async execute({ rawArgs, reply }) {
    if (!rawArgs) {
      return reply(`❌ Hazme una pregunta.\nEjemplo: *${config.prefix}8ball ¿Hoy gano en el juego?*`);
    }

    const respuestas = [
      'Sí, totalmente. ✅',
      'Definitivamente sí. ✨',
      'Todo apunta a que sí. 👍',
      'No cuentes con ello. ❌',
      'Definitivamente no. 🚫',
      'Muy dudoso. 🤔',
      'Tal vez más tarde... ⏳',
      'Pregunta de nuevo cuando tengas suerte. 🎲',
      '¡Sí, sin lugar a dudas! 🔥',
      'Mis sensores dicen que NO. 📉',
    ];

    return reply(`🎱 *Pregunta:* ${rawArgs}\n*Respuesta:* ${aleatorio(respuestas)}`);
  },
};
