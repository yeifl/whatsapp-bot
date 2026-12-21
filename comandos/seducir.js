import { ejecutarAccion } from '../utils/action.js';

export default {
  name: 'seducir',
  aliases: [],
  description: 'Invita a alguien a una cita con un guiño coqueto.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'wink', otaku: 'dance', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} le lanza una mirada coqueta a ${objetivo} y le propone una cita; aceptar es opcional 😏`,
    });
  },
};
