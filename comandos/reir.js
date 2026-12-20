import { ejecutarAccion } from '../utils/action.js';

// !reir @usuario — Se ríe con GIF anime
export default {
  name: 'reir',
  description: 'Se ríe a carcajadas con otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { otaku: 'laugh', waifu: 'happy', nekos: 'pat' },
      texto: (autor, objetivo) => `${autor} se rió a carcajadas con ${objetivo} 😂🤣`,
    });
  },
};
