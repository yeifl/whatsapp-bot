import { ejecutarAccion } from '../utils/action.js';

// !cantar @usuario — Canta a todo pulmón con GIF anime
export default {
  name: 'cantar',
  description: 'Le canta una canción a otro usuario.',
  async execute(ctx) {
    return ejecutarAccion(ctx, {
      gifEndpoints: { waifu: 'wink', otaku: 'dance', nekos: 'hug' },
      texto: (autor, objetivo) => `${autor} le cantó una serenata a todo pulmón a ${objetivo} 🎤🎶`,
    });
  },
};
