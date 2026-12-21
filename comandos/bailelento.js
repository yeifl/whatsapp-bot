import { ejecutarAccion } from '../utils/action.js';

export default {
  name: 'bailelento',
  aliases: [],
  description: 'Invita a alguien a un baile lento, si acepta.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { otaku: 'dance', waifu: 'wink', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} invita a ${objetivo} a un baile lento, solo si le apetece 💃🕺`,
    });
  },
};
