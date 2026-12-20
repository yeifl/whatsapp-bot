import { aleatorio, obtenerMencionados, obtenerNumeroJid } from '../utils/helpers.js';

// !doxeo @usuario — Generador de datos 100% FALSOS en broma
export default {
  name: 'doxeo',
  aliases: [],
  description: 'Genera datos totalmente falsos en broma (humor).',
  async execute({ msg, senderId, reply }) {
    const mencionados = obtenerMencionados(msg);
    const objetivo = mencionados[0] || senderId;

    const ciudades = [
      'Fondo de Bikini, Calle Caracol #12',
      'Villa Pingüino, Polo Sur',
      'Ciudad Gótica, Callejón del Wi-Fi',
      'Aldea de la Hoja, Casa #404',
      'Marte, Cráter Feliz #7',
      'Narnia, Detrás del Armario #3',
    ];
    const ips = ['123.456.789.0', '999.000.111.222', '127.0.0.1 (su propia casa)', '404.404.404.404'];
    const equipos = ['Alcatel con pantalla estrellada', 'Tostadora Smart Pro 2000', 'Calculadora Casio con Wi-Fi', 'Samsung J2 Prime legendario'];
    const debilidades = ['Dormir 5 minutos más', 'Los stickers de gatos', 'El pan recién horneado', 'Quedarse sin batería al 1%'];

    return reply(
      `💻 *ESCÁNER "HACKER" — @${obtenerNumeroJid(objetivo)}*\n` +
        `_(⚠️ 100% BROMA — DATOS COMPLETAMENTE FALSOS)_\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `📍 *Dirección falsa:* ${aleatorio(ciudades)}\n` +
        `🌐 *IP falsa:* ${aleatorio(ips)}\n` +
        `📱 *Dispositivo:* ${aleatorio(equipos)}\n` +
        `🎯 *Debilidad:* ${aleatorio(debilidades)}\n` +
        `🔑 *Contraseña:* "123456_no_la_digo"`,
      [objetivo]
    );
  },
};
