import { ejecutarAccion } from '../utils/action.js';

// !salto @usuario — Salta de emoción con GIF anime
export default {
  name: 'salto',
  description: 'Salta de emoción junto a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'happy', otaku: 'cheers', nekos: 'pat' },
      texto: (autor, objetivo) => `${autor} saltó de la emoción con ${objetivo} 🦘✨`,
    });
  },
};
