import { aleatorio } from '../utils/helpers.js';
import { RETOS_HOT, VERDADES_HOT } from '../juegos/verdad_reto_hot.js';

export default {
  name: 'vdhot',
  aliases: [],
  description: 'Verdad o reto coqueto para parejas adultas.',
  async execute({ args, reply }) {
    const opcion = (args[0] || '').toLowerCase();
    if (opcion && !['verdad', 'reto', 'v', 'r'].includes(opcion)) {
      return reply('Uso: *!vdhot* para elegir al azar, *!vdhot verdad* o *!vdhot reto*.');
    }

    const esVerdad = opcion ? ['verdad', 'v'].includes(opcion) : Math.random() < 0.5;
    const contenido = aleatorio(esVerdad ? VERDADES_HOT : RETOS_HOT);
    const encabezado = esVerdad ? '💭 *VERDAD HOT*' : '🔥 *RETO HOT*';

    return reply(
      `🔞 *VERDAD O RETO PARA PAREJAS*\n` +
        `${encabezado}\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `${contenido}\n\n` +
        `Solo para personas adultas (18+). Todo es opcional: cualquiera puede pasar o detenerse sin presión.`
    );
  },
};
