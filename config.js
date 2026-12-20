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

  // Modo de vinculación al iniciar sesión por primera vez:
  // 'preguntar' -> pregunta en consola si prefieres QR o código de 8 dígitos
  // 'qr'        -> muestra directamente el código QR
  // 'codigo'    -> pide/usa un código de 8 dígitos por número (ideal en celular sin PC)
  modoVinculacion: process.env.AUTH_MODE || 'preguntar',

  // Solo si modoVinculacion = 'codigo' (número con código de país, SIN '+' ni espacios).
  // Ejemplo Colombia: '573001234567' | México: '5215512345678' | España: '346001234567'
  // También puedes usar la variable de entorno PHONE_NUMBER en Railway / Render.
  numeroVinculacion: process.env.PHONE_NUMBER || '',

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
