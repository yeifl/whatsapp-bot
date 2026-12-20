import { ejecutarAccion } from '../utils/action.js';

// !pegar @usuario — Pega de broma con GIF anime
export default {
  name: 'pegar',
  description: 'Pega en broma a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'bonk', otaku: 'punch', nekos: 'slap' },
      texto: (autor, objetivo) => `${autor} le pegó un buen golpe de anime a ${objetivo} 🤕💥`,
    });
  },
};
