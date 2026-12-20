import { ejecutarAccion } from '../utils/action.js';

// !cachetada @usuario — Da una cachetada dramática con GIF anime
export default {
  name: 'cachetada',
  description: 'Le da una cachetada a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'slap', otaku: 'slap', nekos: 'slap' },
      texto: (autor, objetivo) => `${autor} le dio una cachetada épica a ${objetivo} ✋💥`,
    });
  },
};
