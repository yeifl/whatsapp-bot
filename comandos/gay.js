import { obtenerMencionados, obtenerNumeroJid } from '../utils/helpers.js';

// !gay @usuario — Medidor en broma con porcentaje aleatorio
export default {
  name: 'gay',
  aliases: [],
  description: 'Medidor en broma con porcentaje aleatorio.',
  async execute({ msg, senderId, reply }) {
    const mencionados = obtenerMencionados(msg);
    const objetivo = mencionados[0] || senderId;
    const porcentaje = Math.floor(Math.random() * 101);
    const llenos = Math.round(porcentaje / 10);
    const barra = '█'.repeat(llenos) + '░'.repeat(10 - llenos);

    return reply(
      `🏳️‍🌈 *ESCÁNER DE BROMA*\n` +
        `@${obtenerNumeroJid(objetivo)} es *${porcentaje}%* gay\n` +
        `[${barra}]\n` +
        `_(100% humor y broma para el grupo 😄)_`,
      [objetivo]
    );
  },
};
