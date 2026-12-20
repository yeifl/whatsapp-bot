import { config, tiendaItems } from '../config.js';
import { obtenerRango, obtenerUsuario, xpParaSiguienteNivel } from '../database/db.js';
import { barraProgreso, formatearNumero, obtenerMencionados, obtenerNumeroJid } from '../utils/helpers.js';

// !perfil — Muestra nivel, monedas, experiencia, rango, título y pareja
export default {
  name: 'perfil',
  aliases: ['profile'],
  description: 'Muestra tu nivel, monedas, XP y rango.',
  async execute({ msg, senderId, pushName, reply }) {
    const mencionados = obtenerMencionados(msg);
    const objetivo = mencionados[0] || senderId;
    const usuario = obtenerUsuario(objetivo, objetivo === senderId ? pushName : '');

    const xpMeta = xpParaSiguienteNivel(usuario.nivel);
    const rango = obtenerRango(usuario.nivel);
    const itemTitulo = tiendaItems.find((i) => i.id === usuario.tituloActivo);
    const tituloTexto = itemTitulo ? itemTitulo.nombre : 'Sin título (usa !tienda)';
    const parejaTexto = usuario.pareja ? `@${obtenerNumeroJid(usuario.pareja)} 💍` : 'Soltero/a';
    const menciones = [objetivo, ...(usuario.pareja ? [usuario.pareja] : [])];

    return reply(
      `🪪 *PERFIL DE @${obtenerNumeroJid(objetivo)}*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `🎖️ Rango: *${rango}*\n` +
        `🏷️ Título: *${tituloTexto}*\n` +
        `📊 Nivel: *${usuario.nivel}*\n` +
        `✨ XP: *${usuario.xp} / ${xpMeta}*\n` +
        `   ${barraProgreso(usuario.xp, xpMeta, 10)}\n` +
        `${config.monedaSimbolo} Monedas: *${formatearNumero(usuario.monedas)}*\n` +
        `💬 Mensajes: *${formatearNumero(usuario.mensajes)}*\n` +
        `💞 Pareja: ${parejaTexto}`,
      menciones
    );
  },
};
