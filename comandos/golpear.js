import { ejecutarAccion } from '../utils/action.js';

// !golpear @usuario — Golpea de broma con GIF anime
export default {
  name: 'golpear',
  description: 'Golpea en broma a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'bonk', otaku: 'punch', nekos: 'slap' },
      texto: (autor, objetivo) => `${autor} golpeó sin piedad a ${objetivo} 👊🔥`,
    });
  },
};
