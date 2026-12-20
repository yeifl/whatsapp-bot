import { ejecutarAccion } from '../utils/action.js';

// !bailar @usuario — Se pone a bailar con GIF anime
export default {
  name: 'bailar',
  description: 'Baila con otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'dance', otaku: 'dance', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} se puso a bailar con ${objetivo} 💃🕺🎶`,
    });
  },
};
