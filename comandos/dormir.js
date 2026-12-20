import { ejecutarAccion } from '../utils/action.js';

// !dormir @usuario — Se queda dormido/a junto al objetivo con GIF anime
export default {
  name: 'dormir',
  description: 'Se duerme o manda a dormir a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { otaku: 'sleep', waifu: 'cuddle', nekos: 'cuddle' },
      texto: (autor, objetivo) => `${autor} se quedó dormido/a junto a ${objetivo} 😴💤`,
    });
  },
};
