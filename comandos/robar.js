import { config } from '../config.js';
import { guardarDB, obtenerUsuario } from '../database/db.js';
import { formatearNumero, formatearTiempo, obtenerMencionados, obtenerNumeroJid } from '../utils/helpers.js';

// !robar @usuario — Intenta robar monedas a otro usuario (con cooldown y riesgo)
export default {
  name: 'robar',
  aliases: [],
  description: 'Intenta robar monedas a otro usuario.',
  groupOnly: true,
  async execute({ msg, senderId, pushName, reply }) {
    const mencionados = obtenerMencionados(msg);
    const victimaJid = mencionados[0];

    if (!victimaJid || victimaJid === senderId) {
      return reply(`❌ Etiqueta a otro usuario para intentar robarle.\nEjemplo: *${config.prefix}robar @usuario*`);
    }

    const ladron = obtenerUsuario(senderId, pushName);
    const ahora = Date.now();
    const restante = config.robarCooldownMs - (ahora - (ladron.lastRobar || 0));
    if (restante > 0) {
      return reply(`🚓 Espera *${formatearTiempo(restante)}* antes de intentar robar de nuevo.`);
    }

    const victima = obtenerUsuario(victimaJid);
    if (victima.monedas < 20) {
      return reply(`😅 @${obtenerNumeroJid(victimaJid)} está muy pobre (menos de 20 monedas). ¡Déjalo en paz!`, [
        victimaJid,
      ]);
    }

    ladron.lastRobar = ahora;
    const exito = Math.random() < 0.45; // 45% de éxito

    if (exito) {
      const porcentaje = 0.15 + Math.random() * 0.2; // entre 15% y 35%
      const botin = Math.max(10, Math.min(200, Math.floor(victima.monedas * porcentaje)));
      victima.monedas -= botin;
      ladron.monedas += botin;
      guardarDB();
      return reply(
        `🥷 *¡ROBO EXITOSO!*\n` +
          `@${obtenerNumeroJid(senderId)} le robó *${formatearNumero(botin)} ${config.monedaSimbolo}* a @${obtenerNumeroJid(victimaJid)}!`,
        [senderId, victimaJid]
      );
    } else {
      const multa = Math.min(ladron.monedas, Math.max(15, Math.floor(Math.random() * 40) + 15));
      ladron.monedas -= multa;
      guardarDB();
      return reply(
        `🚨 *¡TE ATRAPARON!*\n` +
          `@${obtenerNumeroJid(senderId)} intentó robar a @${obtenerNumeroJid(victimaJid)}, pero la policía lo detuvo.\n` +
          `Multa: *-${formatearNumero(multa)} ${config.monedaSimbolo}*`,
        [senderId, victimaJid]
      );
    }
  },
};
