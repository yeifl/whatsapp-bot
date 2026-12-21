import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from '../config.js';
import { desenvolverMensaje, obtenerMensajeCitado } from '../utils/helpers.js';
import { extraerAudioSticker, mediaASticker, textoASticker } from '../utils/sticker.js';

const silentLogger = pino({ level: 'silent' });
const MAX_MEDIA_BYTES = 64 * 1024 * 1024;

function mediaDemasiadoPesado(mediaMessage) {
  const fileLength = Number(mediaMessage?.fileLength || 0);
  return Number.isFinite(fileLength) && fileLength > MAX_MEDIA_BYTES;
}

// !sticker / !s — Convierte imagen/video/GIF a sticker o crea un sticker de texto
export default {
  name: 'sticker',
  aliases: ['s'],
  description: 'Convierte imagen, video o GIF a sticker de hasta 500 KB; añade audio a videos compatibles.',
  async execute({ sock, msg, chatId, args, rawArgs, reply }) {
    // 1. Modo sticker de texto: "!sticker texto Hola mundo"
    if (args[0] && args[0].toLowerCase() === 'texto') {
      const frase = rawArgs.slice(args[0].length).trim();
      if (!frase) {
        return reply(`❌ Escribe el texto para tu sticker.\nEjemplo: *${config.prefix}sticker texto Hola grupo*`);
      }

      await sock.sendMessage(chatId, { react: { text: '⏳', key: msg.key } });
      try {
        const webp = await textoASticker(frase);
        await sock.sendMessage(chatId, { sticker: webp }, { quoted: msg });
        await sock.sendMessage(chatId, { react: { text: '✅', key: msg.key } });
      } catch (err) {
        await sock.sendMessage(chatId, { react: { text: '❌', key: msg.key } });
        return reply(`❌ Error creando sticker de texto: ${err.message}`);
      }
      return;
    }

    // 2. Modo media: primero busca en el mensaje citado; si no, en el mensaje actual
    const citado = obtenerMensajeCitado(msg);
    const tipoCitado = citado ? getContentType(citado.message) : null;
    const msgActual = desenvolverMensaje(msg.message);
    const tipoActual = getContentType(msgActual);

    let objetivo = null;
    let tipoMedia = null;

    if (tipoCitado === 'imageMessage' || tipoCitado === 'videoMessage') {
      objetivo = citado;
      tipoMedia = tipoCitado;
    } else if (tipoActual === 'imageMessage' || tipoActual === 'videoMessage') {
      objetivo = { key: msg.key, message: msgActual };
      tipoMedia = tipoActual;
    } else {
      return reply(
        `❌ Responde a una *imagen, video o GIF* con *${config.prefix}s* (o envíala con el comando).\n` +
          `💡 También puedes crear stickers de texto con:\n*${config.prefix}sticker texto Tu frase aquí*`
      );
    }

    const esVideo = tipoMedia === 'videoMessage';
    const mediaMessage = esVideo ? objetivo.message.videoMessage : objetivo.message.imageMessage;
    if (mediaDemasiadoPesado(mediaMessage)) {
      return reply('⚠️ El archivo supera el límite de 64 MB. Envía un archivo más liviano.');
    }

    await sock.sendMessage(chatId, { react: { text: '⏳', key: msg.key } });
    try {
      const buffer = await downloadMediaMessage(
        objetivo,
        'buffer',
        {},
        { logger: silentLogger, reuploadRequest: sock.updateMediaMessage }
      );
      if (buffer.length > MAX_MEDIA_BYTES) {
        throw new Error('El archivo supera el límite de 64 MB. Envía un archivo más liviano.');
      }
      const stickerWebp = await mediaASticker(buffer, { esVideo });
      const audioSticker = esVideo ? await extraerAudioSticker(buffer) : null;
      await sock.sendMessage(
        chatId,
        audioSticker ? { sticker: stickerWebp, sound: audioSticker } : { sticker: stickerWebp },
        { quoted: msg }
      );
      if (esVideo && !audioSticker) {
        await reply('ℹ️ El video no tiene una pista de audio. Envié el sticker animado sin sonido.');
      }
      await sock.sendMessage(chatId, { react: { text: '✅', key: msg.key } });
    } catch (err) {
      console.error('❌ Error en !sticker:', err);
      await sock.sendMessage(chatId, { react: { text: '❌', key: msg.key } });
      return reply(`❌ No pude convertir el archivo a sticker.\n_${err.message}_`);
    }
  },
};
