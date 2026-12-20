import { ejecutarAccion } from '../utils/action.js';

// !patear @usuario — Da una patada voladora con GIF anime
export default {
  name: 'patear',
  description: 'Le da una patada en broma a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'kick', otaku: 'kick', nekos: 'slap' },
      texto: (autor, objetivo) => `${autor} mandó a volar de una patada a ${objetivo} 🦵💨`,
    });
  },
};
