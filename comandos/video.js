import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from '../config.js';
import { desenvolverMensaje, obtenerMensajeCitado } from '../utils/helpers.js';

const silentLogger = pino({ level: 'silent' });

// !video / !vid — Reenvía un video conservando su audio original
export default {
  name: 'video',
  aliases: ['vid'],
  description: 'Reenvía un video con su audio original.',
  async execute({ sock, msg, chatId, reply }) {
    const citado = obtenerMensajeCitado(msg);
    const tipoCitado = citado ? getContentType(citado.message) : null;
    const msgActual = desenvolverMensaje(msg.message);
    const tipoActual = getContentType(msgActual);

    let objetivo = null;
    if (tipoCitado === 'videoMessage') {
      objetivo = citado;
    } else if (tipoActual === 'videoMessage') {
      objetivo = { key: msg.key, message: msgActual };
    } else {
      return reply(
        `❌ Responde a un *video* o envíalo con *${config.prefix}video*.\n` +
          `💡 Para crear un sticker animado con el sonido del video, responde con *${config.prefix}s*.`
      );
    }

    await sock.sendMessage(chatId, { react: { text: '⏳', key: msg.key } });
    try {
      const buffer = await downloadMediaMessage(
        objetivo,
        'buffer',
        {},
        { logger: silentLogger, reuploadRequest: sock.updateMediaMessage }
      );
      await sock.sendMessage(
        chatId,
        {
          video: buffer,
          mimetype: objetivo.message.videoMessage?.mimetype || 'video/mp4',
          caption: '🎬 Video con su audio original.',
        },
        { quoted: msg }
      );
      await sock.sendMessage(chatId, { react: { text: '✅', key: msg.key } });
    } catch (err) {
      console.error('❌ Error en !video:', err);
      await sock.sendMessage(chatId, { react: { text: '❌', key: msg.key } });
      return reply(`❌ No pude enviar el video.\n_${err.message}_`);
    }
  },
};
