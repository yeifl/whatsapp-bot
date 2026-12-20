import { config } from '../config.js';
import { guardarDB, obtenerUsuario } from '../database/db.js';
import { aleatorio, obtenerNumeroJid } from '../utils/helpers.js';

// !ruleta — Ruleta rusa de la suerte con premios y castigos
export default {
  name: 'ruleta',
  aliases: [],
  description: 'Ruleta rusa de la suerte con premios y castigos.',
  async execute({ senderId, pushName, reply }) {
    const usuario = obtenerUsuario(senderId, pushName);

    const eventos = [
      { tipo: 'premio', texto: '¡Encontraste un tesoro escondido!', monedas: 80 },
      { tipo: 'premio', texto: '¡Click! Te salvaste y te llevas un bono de suerte.', monedas: 40 },
      { tipo: 'premio', texto: '¡PREMIO MAYOR! La bala era de chocolate 🍫.', monedas: 150 },
      { tipo: 'neutro', texto: '¡Click! La cámara estaba vacía. Sobreviviste ileso/a 😅.', monedas: 0 },
      { tipo: 'castigo', texto: '💥 ¡BANG! Perdiste monedas por mala suerte.', monedas: -40 },
      { tipo: 'castigo', texto: '💀 ¡PUM! Te caíste en la trampa. Pierdes monedas y te toca mandar un sticker gracioso.', monedas: -60 },
      { tipo: 'castigo', texto: '😈 Castigo: escribe un cumplido al último que habló en el chat.', monedas: -20 },
    ];

    const res = aleatorio(eventos);
    usuario.monedas = Math.max(0, usuario.monedas + res.monedas);
    guardarDB();

    const cambio =
      res.monedas > 0
        ? `\nPremio: *+${res.monedas} ${config.monedaSimbolo}*`
        : res.monedas < 0
          ? `\nPérdida: *${res.monedas} ${config.monedaSimbolo}*`
          : '';

    return reply(
      `🔫 *RULETA RUSA — @${obtenerNumeroJid(senderId)}*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `${res.texto}${cambio}\n` +
        `Saldo actual: *${usuario.monedas} ${config.monedaSimbolo}*`,
      [senderId]
    );
  },
};
