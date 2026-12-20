import { ejecutarAccion } from '../utils/action.js';

// !saludar @usuario — Saluda con alegría con GIF anime
export default {
  name: 'saludar',
  description: 'Saluda amistosamente a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'wave', otaku: 'wave', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} saludó con mucha energía a ${objetivo} 👋😊`,
    });
  },
};
