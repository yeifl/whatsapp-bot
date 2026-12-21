import { ejecutarAccion } from '../utils/action.js';

export default {
  name: 'coquetear',
  aliases: [],
  description: 'Coquetea con alguien de forma respetuosa.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'wink', otaku: 'dance', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} le coquetea a ${objetivo} con una sonrisa y un cumplido, sin presión 😉`,
    });
  },
};
