import { ejecutarAccion } from '../utils/action.js';

// !cocinar @usuario — Cocina algo delicioso con GIF anime
export default {
  name: 'cocinar',
  description: 'Cocina algo rico para otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'smile', otaku: 'celebrate', nekos: 'pat' },
      texto: (autor, objetivo) => `${autor} le cocinó un platillo delicioso a ${objetivo} 👨‍🍳🍳`,
    });
  },
};
