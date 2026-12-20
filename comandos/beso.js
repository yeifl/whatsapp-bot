import { ejecutarAccion } from '../utils/action.js';

// !beso @usuario — Envía un beso con GIF anime
export default {
  name: 'beso',
  description: 'Le da un beso a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'kiss', otaku: 'kiss', nekos: 'kiss' },
      texto: (autor, objetivo) => `${autor} le dio un beso a ${objetivo} 😘`,
    });
  },
};
