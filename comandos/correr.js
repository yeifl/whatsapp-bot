import { ejecutarAccion } from '../utils/action.js';

// !correr @usuario — Sale corriendo con GIF anime
export default {
  name: 'correr',
  description: 'Sale corriendo de otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { otaku: 'run', waifu: 'yeet', nekos: 'pat' },
      texto: (autor, objetivo) => `${autor} salió corriendo a toda velocidad de ${objetivo} 🏃‍♂️💨`,
    });
  },
};
