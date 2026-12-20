import { CHISTES } from '../juegos/frases.js';
import { aleatorio } from '../utils/helpers.js';

// !chiste — Cuenta un chiste aleatorio
export default {
  name: 'chiste',
  aliases: [],
  description: 'Cuenta un chiste aleatorio.',
  async execute({ reply }) {
    return reply(`😂 *CHISTE DEL DÍA*\n━━━━━━━━━━━━━━━━━━━━\n${aleatorio(CHISTES)}`);
  },
};
