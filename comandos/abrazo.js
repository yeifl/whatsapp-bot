import { ejecutarAccion } from '../utils/action.js';

// !abrazo @usuario — Envía un abrazo gigante con GIF anime
export default {
  name: 'abrazo',
  description: 'Le da un abrazo gigante a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'hug', otaku: 'hug', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} le dio un abrazo gigante a ${objetivo} 🤗`,
    });
  },
};
