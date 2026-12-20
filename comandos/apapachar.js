import { ejecutarAccion } from '../utils/action.js';

// !apapachar @usuario — Apapacha tiernamente con GIF anime
export default {
  name: 'apapachar',
  description: 'Apapacha con mucho cariño a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'cuddle', otaku: 'cuddle', nekos: 'cuddle' },
      texto: (autor, objetivo) => `${autor} apapachó con muchísimo cariño a ${objetivo} 🥹💞`,
    });
  },
};
