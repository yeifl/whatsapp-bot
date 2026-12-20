import { ejecutarAccion } from '../utils/action.js';

// !abrazar @usuario — Abraza fuertemente con GIF anime
export default {
  name: 'abrazar',
  description: 'Abraza fuertemente a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'hug', otaku: 'hug', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} abrazó muy fuerte a ${objetivo} 🫂💖`,
    });
  },
};
