import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from '../config.js';
import { desenvolverMensaje, obtenerMensajeCitado } from '../utils/helpers.js';
import { crearClipVideo } from '../utils/sticker.js';

const silentLogger = pino({ level: 'silent' });
const MAX_VIDEO_BYTES = 64 * 1024 * 1024;

function videoDemasiadoPesado(videoMessage) {
  const fileLength = Number(videoMessage?.fileLength || 0);
  return Number.isFinite(fileLength) && fileLength > MAX_VIDEO_BYTES;
}

// !clip — Recorta los primeros seis segundos del video, manteniendo el audio
export default {
  name: 'clip',
  aliases: [],
  description: 'Envía un clip cuadrado de hasta 6 segundos con audio.',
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
        `❌ Responde a un *video* o envíalo con *${config.prefix}clip*.\n` +
          `El clip conserva el audio y dura hasta 6 segundos.`
      );
    }

    if (videoDemasiadoPesado(objetivo.message.videoMessage)) {
      return reply('⚠️ El video supera el límite de 64 MB. Envía un archivo más liviano.');
    }

    await sock.sendMessage(chatId, { react: { text: '⏳', key: msg.key } });
    try {
      const buffer = await downloadMediaMessage(
        objetivo,
        'buffer',
        {},
        { logger: silentLogger, reuploadRequest: sock.updateMediaMessage }
      );
      if (buffer.length > MAX_VIDEO_BYTES) {
        throw new Error('El video supera el límite de 64 MB. Envía un archivo más liviano.');
      }

      const clip = await crearClipVideo(buffer);
      await sock.sendMessage(
        chatId,
        {
          video: clip,
          mimetype: 'video/mp4',
          caption: '🎬 Clip cuadrado con audio (máximo 6 segundos).',
          gifPlayback: false,
        },
        { quoted: msg }
      );
      await sock.sendMessage(chatId, { react: { text: '✅', key: msg.key } });
    } catch (err) {
      console.error('❌ Error en !clip:', err);
      await sock.sendMessage(chatId, { react: { text: '❌', key: msg.key } });
      return reply(`❌ No pude crear el clip.\n_${err.message}_`);
    }
  },
};
