import { ejecutarAccion } from '../utils/action.js';

export default {
  name: 'susurrar',
  aliases: [],
  description: 'Dedica un cumplido coqueto a alguien.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'wink', otaku: 'hug', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} le susurra un cumplido coqueto a ${objetivo}, respetando sus límites 🤫`,
    });
  },
};
