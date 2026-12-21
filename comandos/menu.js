import { config } from '../config.js';

// !menu — Lista organizada de todos los comandos del bot estilo Discord
export default {
  name: 'menu',
  aliases: ['ayuda', 'help', 'comandos'],
  description: 'Muestra todos los comandos disponibles.',
  async execute({ reply }) {
    const p = config.prefix;
    const texto =
      `╔════════════════════╗\n` +
      `    🤖 *${config.botName.toUpperCase()}*\n` +
      `╚════════════════════╝\n` +
      `Prefijo: *${p}* | ¡Bot estilo Discord!\n\n` +
      `🎨 *STICKERS*\n` +
      `• ${p}sticker / ${p}s — Sticker; audio si el video tiene (hasta 5 s, 500 KB)\n` +
      `• ${p}sticker texto <frase> — Sticker de texto\n` +
      `• ${p}clip — Video cuadrado de hasta 6 s con audio\n` +
      `• ${p}video / ${p}vid — Video con su audio original\n` +
      `• ${p}togif — Sticker animado a GIF\n` +
      `• ${p}tomedia — Sticker a imagen PNG\n\n` +
      `🎮 *DINÁMICAS Y JUEGOS*\n` +
      `• ${p}verdad | ${p}reto | ${p}verdad_o_reto (${p}vdr)\n` +
      `• ${p}vdhot [verdad|reto] — Para parejas adultas\n` +
      `• ${p}ruleta — Ruleta rusa de premios y castigos\n` +
      `• ${p}ppt <piedra|papel|tijera> — Contra el bot\n` +
      `• ${p}trivia — Cultura general (30s, +50 monedas)\n` +
      `• ${p}adivina — Adivina el número (1 al 100)\n` +
      `• ${p}top — Ranking de mensajes y monedas\n\n` +
      `🪙 *ECONOMÍA Y NIVELES*\n` +
      `• ${p}perfil | ${p}daily | ${p}apostar <cant>\n` +
      `• ${p}robar @usuario | ${p}tienda | ${p}comprar <id>\n` +
      `• _Cada mensaje suma +${config.xpPorMensaje} XP automático_\n\n` +
      `🎭 *ACCIÓN / ROLEPLAY (GIF)*\n` +
      `• ${p}abrazo ${p}beso ${p}cachetada ${p}golpear\n` +
      `• ${p}acariciar ${p}morder ${p}saludar ${p}bailar\n` +
      `• ${p}dormir ${p}llorar ${p}enojar ${p}reir\n` +
      `• ${p}abrazar ${p}apapachar ${p}pegar ${p}patear\n` +
      `• ${p}salto ${p}correr ${p}cocinar ${p}cantar\n` +
      `• ${p}coquetear ${p}seducir ${p}bailelento ${p}susurrar (coquetos)\n` +
      `• ${p}casarse ${p}divorciarse\n\n` +
      `😂 *DIVERTIDOS EXTRA*\n` +
      `• ${p}ship @u1 @u2 | ${p}gay @user | ${p}8ball <pregunta>\n` +
      `• ${p}chiste | ${p}piropo @user | ${p}doxeo @user\n\n` +
      `🛡️ *ADMINISTRACIÓN*\n` +
      `• ${p}todos / ${p}tagall [mensaje]\n` +
      `• ${p}bienvenida on|off | ${p}antilink on|off\n` +
      `• ${p}kick @usuario (solo admins)`;

    return reply(texto);
  },
};
