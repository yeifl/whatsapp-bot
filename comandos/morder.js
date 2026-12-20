import { ejecutarAccion } from '../utils/action.js';

// !morder @usuario — Muerde en broma con GIF anime
export default {
  name: 'morder',
  description: 'Muerde en broma a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'bite', otaku: 'bite', nekos: 'cuddle' },
      texto: (autor, objetivo) => `${autor} mordió a ${objetivo} 😈🦷`,
    });
  },
};
