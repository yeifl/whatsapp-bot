import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from '../config.js';
import { obtenerMensajeCitado } from '../utils/helpers.js';
import { stickerAnimadoAGif } from '../utils/sticker.js';

const silentLogger = pino({ level: 'silent' });

// !togif — Convierte un sticker animado citado a GIF (video MP4 con reproducción en bucle)
export default {
  name: 'togif',
  aliases: [],
  description: 'Convierte un sticker animado en GIF.',
  async execute({ sock, msg, chatId, reply }) {
    const citado = obtenerMensajeCitado(msg);
    const tipo = citado ? getContentType(citado.message) : null;

    if (tipo !== 'stickerMessage') {
      return reply(`❌ Responde a un *sticker animado* con *${config.prefix}togif*.`);
    }

    await sock.sendMessage(chatId, { react: { text: '⏳', key: msg.key } });
    try {
      const webpBuffer = await downloadMediaMessage(
        citado,
        'buffer',
        {},
        { logger: silentLogger, reuploadRequest: sock.updateMediaMessage }
      );
      const mp4Buffer = await stickerAnimadoAGif(webpBuffer);
      await sock.sendMessage(
        chatId,
        { video: mp4Buffer, gifPlayback: true, caption: '🎞️ Aquí tienes tu sticker convertido a GIF.' },
        { quoted: msg }
      );
      await sock.sendMessage(chatId, { react: { text: '✅', key: msg.key } });
    } catch (err) {
      await sock.sendMessage(chatId, { react: { text: '❌', key: msg.key } });
      return reply(`❌ No pude convertir el sticker a GIF.\n_${err.message}_`);
    }
  },
};
