import { ejecutarAccion } from '../utils/action.js';

// !acariciar @usuario — Acaricia con cariño con GIF anime
export default {
  name: 'acariciar',
  description: 'Acaricia tiernamente a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'pat', otaku: 'pat', nekos: 'pat' },
      texto: (autor, objetivo) => `${autor} acarició suavemente a ${objetivo} 🥰`,
    });
  },
};
