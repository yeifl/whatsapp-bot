import { ejecutarAccion } from '../utils/action.js';

// !llorar @usuario — Llora dramáticamente con GIF anime
export default {
  name: 'llorar',
  description: 'Llora de forma dramática por otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'cry', otaku: 'cry', nekos: 'cuddle' },
      texto: (autor, objetivo) => `${autor} se puso a llorar desconsoladamente por culpa de ${objetivo} 😭`,
    });
  },
};
