import { ejecutarAccion } from '../utils/action.js';

// !enojar @usuario — Se enoja con GIF anime
export default {
  name: 'enojar',
  description: 'Se enoja dramáticamente con otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { otaku: 'mad', waifu: 'bully', nekos: 'slap' },
      texto: (autor, objetivo) => `${autor} se enojó muchísimo con ${objetivo} 😡💢`,
    });
  },
};
