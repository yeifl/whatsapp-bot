// ============================================================
// CONFIGURACIÓN GLOBAL DEL BOT
// ============================================================

export const config = {
  // Nombre del bot visible en mensajes y menú
  botName: 'NexusBot',

  // Prefijo obligatorio de comandos (ejemplo: !menu, !sticker, !trivia)
  prefix: '!',

  // Números de los dueños (sin '+' ni espacios). Ejemplo: ['573001234567']
  owners: [],

  // Responder también en chats privados (normales) además de grupos.
  responderEnPrivado: true,

  // Permitir que el propio número vinculado (tú) use comandos del bot.
  // El bot igual ignora los mensajes que ÉL mismo envía para evitar bucles.
  permitirComandosPropios: true,

  // Metadatos por defecto para los stickers creados
  stickerPack: 'NexusBot Stickers',
  stickerAuthor: 'Bot estilo Discord',

  // Economía y niveles (XP)
  monedaNombre: 'monedas',
  monedaSimbolo: '🪙',
  xpPorMensaje: 5, // Cada mensaje da exactamente 5 XP
  dailyMonedas: 100, // !daily entrega 100 monedas cada 24h
  dailyCooldownMs: 24 * 60 * 60 * 1000,
  robarCooldownMs: 15 * 60 * 1000, // 15 min entre intentos de robo

  // Rutas de almacenamiento
  authDir: './database/auth_session',
  dbPath: './database/db.json',

  // Puerto HTTP opcional (útil para mantener vivo el bot en Render / Railway 24/7)
  port: Number(process.env.PORT) || 3000,
};

// Catálogo de títulos y roles ficticios comprables en !tienda / !comprar
export const tiendaItems = [
  {
    id: 'novato',
    nombre: '🌱 Novato VIP',
    precio: 150,
    descripcion: 'Tu primer título especial en el perfil.',
  },
  {
    id: 'memero',
    nombre: '😂 Rey del Meme',
    precio: 300,
    descripcion: 'Rol ficticio para el alma cómica del grupo.',
  },
  {
    id: 'gamer',
    nombre: '🎮 Pro Gamer',
    precio: 500,
    descripcion: 'Demuestra que dominas las dinámicas y juegos.',
  },
  {
    id: 'millonario',
    nombre: '💎 Millonario',
    precio: 1000,
    descripcion: 'Título brillante para quienes ahorran duro.',
  },
  {
    id: 'leyenda',
    nombre: '👑 Leyenda Suprema',
    precio: 2500,
    descripcion: 'El rango ficticio más épico de todo el servidor.',
  },
  {
    id: 'diablo',
    nombre: '😈 Caos Total',
    precio: 1800,
    descripcion: 'Para los fanáticos de los retos y las travesuras.',
  },
];
