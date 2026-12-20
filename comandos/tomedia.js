import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from '../config.js';
import { obtenerMensajeCitado } from '../utils/helpers.js';
import { stickerAImagen } from '../utils/sticker.js';

const silentLogger = pino({ level: 'silent' });

// !tomedia — Convierte un sticker citado a imagen PNG
export default {
  name: 'tomedia',
  aliases: ['toimg'],
  description: 'Convierte un sticker en una imagen.',
  async execute({ sock, msg, chatId, reply }) {
    const citado = obtenerMensajeCitado(msg);
    const tipo = citado ? getContentType(citado.message) : null;

    if (tipo !== 'stickerMessage') {
      return reply(`❌ Responde a un *sticker* con *${config.prefix}tomedia*.`);
    }

    await sock.sendMessage(chatId, { react: { text: '⏳', key: msg.key } });
    try {
      const webpBuffer = await downloadMediaMessage(
        citado,
        'buffer',
        {},
        { logger: silentLogger, reuploadRequest: sock.updateMediaMessage }
      );
      const pngBuffer = await stickerAImagen(webpBuffer);
      await sock.sendMessage(
        chatId,
        { image: pngBuffer, caption: '🖼️ Aquí tienes tu sticker convertido a imagen.' },
        { quoted: msg }
      );
      await sock.sendMessage(chatId, { react: { text: '✅', key: msg.key } });
    } catch (err) {
      await sock.sendMessage(chatId, { react: { text: '❌', key: msg.key } });
      return reply(`❌ No pude convertir el sticker a imagen.\n_${err.message}_`);
    }
  },
};
