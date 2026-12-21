import { getContentType, jidNormalizedUser } from '@whiskeysockets/baileys';
import { config } from '../config.js';

/**
 * Normaliza un JID de WhatsApp (soporta @s.whatsapp.net y @lid de Baileys v7).
 */
export function normalizarJid(jid = '') {
  if (!jid) return '';
  try {
    return jidNormalizedUser(jid);
  } catch {
    return String(jid);
  }
}

/**
 * Extrae el identificador numérico antes de @ o : para usarlo en menciones (@numero).
 */
export function obtenerNumeroJid(jid = '') {
  return String(jid).split('@')[0].split(':')[0];
}

/**
 * Desenvuelve mensajes efímeros, de ver una sola vez o documentos con caption.
 */
export function desenvolverMensaje(message) {
  if (!message) return null;
  if (message.ephemeralMessage?.message) return desenvolverMensaje(message.ephemeralMessage.message);
  if (message.viewOnceMessage?.message) return desenvolverMensaje(message.viewOnceMessage.message);
  if (message.viewOnceMessageV2?.message) return desenvolverMensaje(message.viewOnceMessageV2.message);
  if (message.viewOnceMessageV2Extension?.message) {
    return desenvolverMensaje(message.viewOnceMessageV2Extension.message);
  }
  if (message.documentWithCaptionMessage?.message) {
    return desenvolverMensaje(message.documentWithCaptionMessage.message);
  }
  return message;
}

/**
 * Extrae el texto legible de un mensaje (texto normal, extendido o pie de foto/video).
 */
export function extraerTexto(rawMessage) {
  const msg = desenvolverMensaje(rawMessage);
  if (!msg) return '';
  const tipo = getContentType(msg);
  if (!tipo) return '';

  switch (tipo) {
    case 'conversation':
      return msg.conversation || '';
    case 'extendedTextMessage':
      return msg.extendedTextMessage?.text || '';
    case 'imageMessage':
      return msg.imageMessage?.caption || '';
    case 'videoMessage':
      return msg.videoMessage?.caption || '';
    case 'documentMessage':
      return msg.documentMessage?.caption || '';
    default:
      return '';
  }
}

/**
 * Devuelve el contextInfo (para menciones y mensaje citado).
 */
export function obtenerContextInfo(rawMessage) {
  const msg = desenvolverMensaje(rawMessage);
  if (!msg) return null;
  const tipo = getContentType(msg);
  if (!tipo) return null;
  return msg[tipo]?.contextInfo || null;
}

/**
 * Construye el objeto del mensaje citado compatible con downloadMediaMessage.
 */
export function obtenerMensajeCitado(msgObj) {
  const ctx = obtenerContextInfo(msgObj.message);
  if (!ctx?.quotedMessage) return null;
  const msgInterno = desenvolverMensaje(ctx.quotedMessage);
  if (!msgInterno) return null;
  return {
    key: {
      remoteJid: msgObj.key.remoteJid,
      id: ctx.stanzaId,
      participant: ctx.participant,
      fromMe: false,
    },
    message: msgInterno,
  };
}

/**
 * Obtiene los usuarios mencionados con @ o, si no hay, el autor del mensaje citado.
 */
export function obtenerMencionados(msgObj) {
  const ctx = obtenerContextInfo(msgObj.message);
  const menciones = ctx?.mentionedJid || [];
  if (menciones.length > 0) return menciones.map(normalizarJid);
  if (ctx?.participant) return [normalizarJid(ctx.participant)];
  return [];
}

/**
 * Comprueba si un JID pertenece a la lista de owners en config.js.
 */
export function esOwner(senderJid, senderAlt = '') {
  const numeros = [senderJid, senderAlt].filter(Boolean).map(obtenerNumeroJid);
  return config.owners.some((o) => numeros.includes(String(o).replace(/\D/g, '')));
}

/**
 * Comprueba si quien envía el mensaje y el bot son administradores en un grupo.
 * Compatible tanto con @s.whatsapp.net como con @lid (Baileys v7).
 */
export function obtenerEstadoAdmin(participantes = [], senderJid = '', botJid = '', botLid = '', senderAlt = '') {
  const senderNorm = normalizarJid(senderJid);
  const senderNum = obtenerNumeroJid(senderNorm);
  const senderAltNorm = normalizarJid(senderAlt);
  const senderAltNum = obtenerNumeroJid(senderAltNorm);
  const botNorm = normalizarJid(botJid);
  const botNum = obtenerNumeroJid(botNorm);
  const botLidNorm = normalizarJid(botLid);
  const botLidNum = obtenerNumeroJid(botLidNorm);

  const coincide = (p, targetNorm, targetNum) => {
    if (!targetNorm && !targetNum) return false;
    const ids = [p.id, p.jid, p.lid, p.phoneNumber].filter(Boolean);
    return ids.some((id) => {
      const idNorm = normalizarJid(id);
      const idNum = obtenerNumeroJid(idNorm);
      return (targetNorm && idNorm === targetNorm) || (targetNum && idNum === targetNum);
    });
  };

  const entrySender = participantes.find(
    (p) =>
      coincide(p, senderNorm, senderNum) ||
      coincide(p, senderAltNorm, senderAltNum)
  );
  const entryBot = participantes.find(
    (p) => coincide(p, botNorm, botNum) || coincide(p, botLidNorm, botLidNum)
  );

  const tieneRolAdmin = (p) =>
    p?.admin === 'admin' || p?.admin === 'superadmin' || p?.isAdmin === true || p?.isSuperAdmin === true;

  return {
    esSenderAdmin: tieneRolAdmin(entrySender) || esOwner(senderJid, senderAlt),
    esBotAdmin: tieneRolAdmin(entryBot),
  };
}

/**
 * Formatea milisegundos a texto legible (ej: 2h 15m 10s).
 */
export function formatearTiempo(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const partes = [];
  if (h > 0) partes.push(`${h}h`);
  if (m > 0) partes.push(`${m}m`);
  if (s > 0 || partes.length === 0) partes.push(`${s}s`);
  return partes.join(' ');
}

/**
 * Formatea un número con separador de miles en español.
 */
export function formatearNumero(n) {
  return Number(n || 0).toLocaleString('es-ES');
}

/**
 * Selecciona un elemento aleatorio de un arreglo.
 */
export function aleatorio(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Detecta enlaces de invitación de otros grupos de WhatsApp (para !antilink).
 */
export function contieneLinkGrupo(texto = '') {
  return /(?:https?:\/\/)?chat\.whatsapp\.com\/(?:invite\/)?[A-Za-z0-9]{15,}/i.test(texto);
}

/**
 * Genera una barra visual de progreso para XP.
 */
export function barraProgreso(actual, total, tamano = 10) {
  const ratio = Math.min(1, Math.max(0, total > 0 ? actual / total : 0));
  const llenos = Math.round(ratio * tamano);
  return `${'█'.repeat(llenos)}${'░'.repeat(tamano - llenos)} ${Math.round(ratio * 100)}%`;
}
