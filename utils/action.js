import { convertirAGifMp4 } from './sticker.js';
import { obtenerMencionados, obtenerNumeroJid, normalizarJid } from './helpers.js';

/**
 * Obtiene una URL de GIF anime usando APIs públicas (waifu.pics -> otakugifs -> nekos.life).
 */
export async function obtenerGifAccion({ waifu, otaku, nekos } = {}) {
  const fuentes = [];

  if (waifu) {
    fuentes.push(async () => {
      const res = await fetch(`https://api.waifu.pics/sfw/${waifu}`, {
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) throw new Error(`waifu.pics HTTP ${res.status}`);
      const data = await res.json();
      return data.url || null;
    });
  }

  if (otaku) {
    fuentes.push(async () => {
      const res = await fetch(`https://api.otakugifs.xyz/gif?reaction=${otaku}`, {
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) throw new Error(`otakugifs HTTP ${res.status}`);
      const data = await res.json();
      return data.url || null;
    });
  }

  if (nekos) {
    fuentes.push(async () => {
      const res = await fetch(`https://nekos.life/api/v2/img/${nekos}`, {
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) throw new Error(`nekos.life HTTP ${res.status}`);
      const data = await res.json();
      return data.url || null;
    });
  }

  for (const fn of fuentes) {
    try {
      const url = await fn();
      if (url) return url;
    } catch {
      // probar la siguiente API de respaldo
    }
  }
  return null;
}

/**
 * Ejecuta un comando de acción / roleplay estilo Discord.
 * Envía el texto + GIF de anime convertido a MP4 (gifPlayback: true).
 * Si no se menciona a nadie, la acción va dirigida al bot.
 */
export async function ejecutarAccion(ctx, opciones) {
  const { sock, msg, chatId, senderId, botJid, reply } = ctx;
  const { texto, gifEndpoints, efectoExtra } = opciones;

  const mencionados = obtenerMencionados(msg);
  const targetJid = mencionados[0] || normalizarJid(botJid);
  const esAlBot = !mencionados[0] || targetJid === normalizarJid(botJid);

  const autorTag = `@${obtenerNumeroJid(senderId)}`;
  const objetivoTag = esAlBot ? `*${ctx.botName || 'el bot'}*` : `@${obtenerNumeroJid(targetJid)}`;
  const listaMenciones = esAlBot ? [senderId] : [senderId, targetJid];

  let mensajeFinal = texto(autorTag, objetivoTag, esAlBot);

  // Permite lógica extra (ej: guardar matrimonio o divorcio en la base de datos)
  if (typeof efectoExtra === 'function') {
    const extra = await efectoExtra({ senderId, targetJid, esAlBot, ctx });
    if (extra) mensajeFinal += `\n${extra}`;
  }

  const gifUrl = await obtenerGifAccion(gifEndpoints);
  if (!gifUrl) {
    return reply(mensajeFinal, listaMenciones);
  }

  try {
    const res = await fetch(gifUrl, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arrayBuf = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const esGif = gifUrl.toLowerCase().endsWith('.gif') || (res.headers.get('content-type') || '').includes('gif');

    if (esGif) {
      const mp4Buffer = await convertirAGifMp4(buffer, 'gif');
      await sock.sendMessage(
        chatId,
        {
          video: mp4Buffer,
          gifPlayback: true,
          caption: mensajeFinal,
          mentions: listaMenciones,
        },
        { quoted: msg }
      );
    } else {
      await sock.sendMessage(
        chatId,
        {
          image: buffer,
          caption: mensajeFinal,
          mentions: listaMenciones,
        },
        { quoted: msg }
      );
    }
  } catch (err) {
    console.warn('⚠️ No se pudo enviar el GIF de acción, enviando solo texto:', err.message);
    return reply(mensajeFinal, listaMenciones);
  }
}
