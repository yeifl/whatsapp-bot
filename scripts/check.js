// Script de verificación rápida: valida que todos los comandos carguen bien,
// que haya +100 verdades y +100 retos, y que FFmpeg esté accesible.
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { VERDADES, RETOS } from '../juegos/verdad_reto.js';
import { TRIVIA_PREGUNTAS } from '../juegos/trivia_data.js';
import { obtenerRutaFfmpeg, textoASticker, stickerAImagen, convertirAGifMp4 } from '../utils/sticker.js';
import { obtenerGifAccion } from '../utils/action.js';
import { obtenerEstadoAdmin } from '../utils/helpers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

async function verificar() {
  console.log('🔍 Verificando bot...\n');

  // 1. Verificar comandos en comandos/
  const carpetaCmd = join(rootDir, 'comandos');
  const archivos = readdirSync(carpetaCmd).filter((f) => f.endsWith('.js')).sort();
  const nombres = [];
  for (const archivo of archivos) {
    const mod = await import(pathToFileURL(join(carpetaCmd, archivo)).href);
    const cmd = mod.default;
    if (!cmd || !cmd.name || typeof cmd.execute !== 'function') {
      throw new Error(`Comando inválido: ${archivo}`);
    }
    nombres.push(cmd.name);
  }
  console.log(`✅ Comandos cargados (${nombres.length}): ${nombres.join(', ')}`);

  // 2. Verificar permisos usando JID alternativos y los flags de Baileys v7
  const estadoAdmin = obtenerEstadoAdmin(
    [
      { id: '111111@lid', phoneNumber: '573001000001@s.whatsapp.net', isAdmin: true },
      { id: '222222@lid', phoneNumber: '573001000002@s.whatsapp.net', isSuperAdmin: true },
    ],
    '999999@lid',
    '573001000002@s.whatsapp.net',
    '222222@lid',
    '573001000001@s.whatsapp.net'
  );
  if (!estadoAdmin.esSenderAdmin || !estadoAdmin.esBotAdmin) {
    throw new Error('No se detectaron los roles admin con JID alternativo/LID.');
  }
  const estadoNoAdmin = obtenerEstadoAdmin(
    [{ id: '333333@lid', phoneNumber: '573001000003@s.whatsapp.net', admin: null }],
    '333333@lid'
  );
  if (estadoNoAdmin.esSenderAdmin) {
    throw new Error('Un participante sin rol admin fue autorizado.');
  }
  console.log('✅ Permisos de admin validados para LID/PN y flags de Baileys v7');

  // 3. Verificar bancos de datos de juegos
  console.log(`✅ Verdades: ${VERDADES.length} (requerido: >100)`);
  console.log(`✅ Retos: ${RETOS.length} (requerido: >100)`);
  console.log(`✅ Trivias: ${TRIVIA_PREGUNTAS.length}`);

  if (VERDADES.length < 100 || RETOS.length < 100) {
    throw new Error('Se requieren al menos 100 verdades y 100 retos.');
  }

  // 4. Verificar FFmpeg creando un sticker de texto real y convirtiéndolo a PNG
  console.log(`🔧 FFmpeg detectado: ${obtenerRutaFfmpeg()}`);
  const webp = await textoASticker('Prueba NexusBot');
  const png = await stickerAImagen(webp);
  console.log(`✅ Sticker de texto generado (${webp.length} bytes) y convertido a PNG (${png.length} bytes)`);

  // 5. Probar conectividad opcional a API de GIFs
  const gifUrl = await obtenerGifAccion({ waifu: 'hug', otaku: 'hug', nekos: 'hug' });
  console.log(`✅ API GIF de prueba: ${gifUrl || 'sin conexión a internet (fallback a texto activo)'}`);

  if (gifUrl && gifUrl.endsWith('.gif')) {
    const res = await fetch(gifUrl);
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      const mp4 = await convertirAGifMp4(buf, 'gif');
      console.log(`✅ Conversión GIF -> MP4 para WhatsApp OK (${mp4.length} bytes)`);
    }
  }

  console.log('\n🎉 ¡Todo verificado sin errores! Listo para ejecutar npm start.');
}

verificar().catch((err) => {
  console.error('❌ Falló la verificación:', err);
  process.exit(1);
});
