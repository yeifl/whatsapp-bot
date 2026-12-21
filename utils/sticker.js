import { spawn } from 'child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { randomUUID, randomBytes } from 'crypto';
import webp from 'node-webpmux';
import { config } from '../config.js';

let rutaFfmpegCache = null;

/**
 * Localiza el ejecutable de FFmpeg (PATH o instalación de WinGet en Windows).
 */
export function obtenerRutaFfmpeg() {
  if (rutaFfmpegCache) return rutaFfmpegCache;

  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const enlaceWinget = join(localAppData, 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe');
    if (existsSync(enlaceWinget)) {
      rutaFfmpegCache = enlaceWinget;
      return rutaFfmpegCache;
    }

    const paquetes = join(localAppData, 'Microsoft', 'WinGet', 'Packages');
    if (existsSync(paquetes)) {
      for (const dir of readdirSync(paquetes)) {
        if (!dir.toLowerCase().includes('ffmpeg')) continue;
        const carpetaPkg = join(paquetes, dir);
        for (const sub of readdirSync(carpetaPkg)) {
          const candidato = join(carpetaPkg, sub, 'bin', 'ffmpeg.exe');
          if (existsSync(candidato)) {
            rutaFfmpegCache = candidato;
            return rutaFfmpegCache;
          }
        }
      }
    }
  }

  rutaFfmpegCache = 'ffmpeg';
  return rutaFfmpegCache;
}

function obtenerRutaFfprobe() {
  const ffmpeg = obtenerRutaFfmpeg();
  const ffprobeName = ffmpeg.toLowerCase().endsWith('.exe') ? 'ffprobe.exe' : 'ffprobe';
  return ffmpeg.replace(/ffmpeg(?:\.exe)?$/i, ffprobeName);
}

/**
 * Busca una fuente del sistema (Windows o Linux) para dibujar texto en !sticker texto.
 */
function obtenerFuenteSistema() {
  const candidatas = [
    'C:/Windows/Fonts/arialbd.ttf',
    'C:/Windows/Fonts/arial.ttf',
    'C:/Windows/Fonts/seguiemj.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
  ];
  return candidatas.find((p) => existsSync(p)) || null;
}

/**
 * Ejecuta FFmpeg con los argumentos dados y devuelve una Promesa.
 */
export function ejecutarFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const bin = obtenerRutaFfmpeg();
    const proceso = spawn(bin, args, { windowsHide: true });
    let stderr = '';
    proceso.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    proceso.on('error', (err) => {
      reject(
        new Error(
          `No se pudo ejecutar FFmpeg (${bin}). Instálalo para usar stickers y GIFs. Detalle: ${err.message}`
        )
      );
    });
    proceso.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg terminó con error (${code}): ${stderr.slice(-400)}`));
    });
  });
}

function ejecutarFfprobe(args) {
  return new Promise((resolve, reject) => {
    const bin = obtenerRutaFfprobe();
    const proceso = spawn(bin, args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    proceso.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    proceso.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    proceso.on('error', (err) => {
      reject(new Error(`No se pudo ejecutar FFprobe (${bin}): ${err.message}`));
    });
    proceso.on('close', (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(`FFprobe terminó con error (${code}): ${stderr.slice(-400)}`));
    });
  });
}

function archivoTemp(ext) {
  const dir = join(tmpdir(), 'whatsapp-bot-discord');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return join(dir, `${randomUUID()}.${ext}`);
}

function borrarSeguro(ruta) {
  try {
    if (ruta && existsSync(ruta)) unlinkSync(ruta);
  } catch {
    // ignorar
  }
}

/**
 * Construye los metadatos EXIF en el formato oficial que lee WhatsApp.
 */
function crearExif(pack, autor, emojis = ['✨']) {
  const json = {
    'sticker-pack-id': `com.nexusbot.${randomBytes(6).toString('hex')}`,
    'sticker-pack-name': pack || config.stickerPack,
    'sticker-pack-publisher': autor || config.stickerAuthor,
    emojis,
  };
  const header = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x16, 0x00, 0x00, 0x00,
  ]);
  const payload = Buffer.from(JSON.stringify(json), 'utf-8');
  const exif = Buffer.concat([header, payload]);
  exif.writeUIntLE(payload.length, 14, 4);
  return exif;
}

/**
 * Incrusta metadatos EXIF (pack y autor) dentro de un buffer WebP.
 */
export async function agregarExifSticker(webpBuffer, pack, autor) {
  const img = new webp.Image();
  await img.load(webpBuffer);
  img.exif = crearExif(pack, autor);
  return await img.save(null);
}

/**
 * Convierte imagen, video o GIF a sticker WebP 512x512 con metadatos.
 */
export async function mediaASticker(bufferEntrada, { esVideo = false, pack, autor } = {}) {
  const entrada = archivoTemp(esVideo ? 'mp4' : 'png');
  const salida = archivoTemp('webp');
  const maxStickerBytes = 500 * 1024;
  try {
    writeFileSync(entrada, bufferEntrada);
    const filtroEscala =
      'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000';

    if (esVideo) {
      const perfiles = [
        { fps: 12, calidad: 55 },
        { fps: 10, calidad: 45 },
        { fps: 8, calidad: 35 },
        { fps: 6, calidad: 25 },
        { fps: 5, calidad: 15 },
      ];

      for (const perfil of perfiles) {
        await ejecutarFfmpeg([
          '-y',
          '-i', entrada,
          '-t', '5',
          '-vf', `${filtroEscala},fps=${perfil.fps}`,
          '-pix_fmt', 'yuva420p',
          '-vcodec', 'libwebp',
          '-loop', '0',
          '-preset', 'default',
          '-an',
          '-fps_mode', 'passthrough',
          '-quality', String(perfil.calidad),
          '-lossless', '0',
          salida,
        ]);

        const sticker = await agregarExifSticker(readFileSync(salida), pack || config.stickerPack, autor || config.stickerAuthor);
        if (sticker.length <= maxStickerBytes) return sticker;
      }

      throw new Error('El sticker supera 500 KB incluso después de comprimirlo. Prueba con un video de menos movimiento.');
    } else {
      await ejecutarFfmpeg([
        '-y',
        '-i', entrada,
        '-vf', filtroEscala,
        '-vcodec', 'libwebp',
        '-preset', 'default',
        '-quality', '75',
        '-lossless', '0',
        salida,
      ]);
    }

    const webpCrudo = readFileSync(salida);
    return await agregarExifSticker(webpCrudo, pack || config.stickerPack, autor || config.stickerAuthor);
  } finally {
    borrarSeguro(entrada);
    borrarSeguro(salida);
  }
}

/**
 * Extrae hasta cinco segundos de audio Ogg Opus para un sticker con sonido.
 */
export async function extraerAudioSticker(bufferEntrada) {
  const entrada = archivoTemp('mp4');
  const salida = archivoTemp('ogg');
  try {
    writeFileSync(entrada, bufferEntrada);
    const pistas = await ejecutarFfprobe([
      '-v', 'error',
      '-select_streams', 'a:0',
      '-show_entries', 'stream=index',
      '-of', 'csv=p=0',
      entrada,
    ]);
    if (!pistas.trim()) return null;

    await ejecutarFfmpeg([
      '-y',
      '-i', entrada,
      '-t', '5',
      '-map', '0:a:0',
      '-vn',
      '-c:a', 'libopus',
      '-b:a', '64k',
      '-ar', '48000',
      '-ac', '1',
      '-f', 'ogg',
      salida,
    ]);
    return readFileSync(salida);
  } finally {
    borrarSeguro(entrada);
    borrarSeguro(salida);
  }
}

/**
 * Divide texto largo en varias líneas para que quepa bonito dentro del sticker 512x512.
 */
function envolverTexto(texto, maxPorLinea = 14) {
  const palabras = texto.trim().split(/\s+/);
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    if ((actual + ' ' + p).trim().length <= maxPorLinea) {
      actual = (actual + ' ' + p).trim();
    } else {
      if (actual) lineas.push(actual);
      actual = p;
    }
  }
  if (actual) lineas.push(actual);
  return lineas.slice(0, 6).join('\n');
}

/**
 * Crea un sticker de texto sobre un fondo de color usando FFmpeg drawtext.
 */
export async function textoASticker(texto, { colorFondo = '0x1e1f22', colorTexto = 'white' } = {}) {
  const rutaTxt = archivoTemp('txt');
  const salida = archivoTemp('webp');
  try {
    const limpio = envolverTexto(texto, 14);
    writeFileSync(rutaTxt, limpio, 'utf-8');

    // Escapar ruta para sintaxis de filtros FFmpeg en Windows
    const rutaTxtEscapada = rutaTxt.replace(/\\/g, '/').replace(/:/g, '\\:');
    const fuente = obtenerFuenteSistema();
    const optFuente = fuente ? `:fontfile='${fuente.replace(/:/g, '\\:')}'` : '';

    // Tamaño dinámico según longitud
    const fontSize = limpio.length > 45 ? 44 : limpio.length > 20 ? 58 : 74;

    const filtroDrawtext =
      `drawtext=textfile='${rutaTxtEscapada}'${optFuente}` +
      `:fontcolor=${colorTexto}:fontsize=${fontSize}` +
      `:line_spacing=12:x=(w-text_w)/2:y=(h-text_h)/2`;

    await ejecutarFfmpeg([
      '-y',
      '-f', 'lavfi',
      '-i', `color=c=${colorFondo}:s=512x512:d=1`,
      '-vf', filtroDrawtext,
      '-frames:v', '1',
      '-vcodec', 'libwebp',
      '-quality', '85',
      salida,
    ]);

    const webpCrudo = readFileSync(salida);
    return await agregarExifSticker(webpCrudo, config.stickerPack, config.stickerAuthor);
  } finally {
    borrarSeguro(rutaTxt);
    borrarSeguro(salida);
  }
}

/**
 * Crea un clip cuadrado de hasta seis segundos y conserva la pista de audio.
 */
export async function crearClipVideo(bufferEntrada) {
  const entrada = archivoTemp('mp4');
  const salida = archivoTemp('mp4');
  try {
    writeFileSync(entrada, bufferEntrada);
    await ejecutarFfmpeg([
      '-y',
      '-i', entrada,
      '-t', '6',
      '-map', '0:v:0',
      '-map', '0:a?',
      '-vf', 'scale=512:512:force_original_aspect_ratio=increase,crop=512:512,setsar=1,fps=24',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '26',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '96k',
      '-ac', '2',
      '-movflags', '+faststart',
      salida,
    ]);
    return readFileSync(salida);
  } finally {
    borrarSeguro(entrada);
    borrarSeguro(salida);
  }
}

/**
 * Convierte un sticker estático (WebP) a imagen PNG.
 */
export async function stickerAImagen(webpBuffer) {
  const entrada = archivoTemp('webp');
  const salida = archivoTemp('png');
  try {
    writeFileSync(entrada, webpBuffer);
    await ejecutarFfmpeg(['-y', '-i', entrada, '-frames:v', '1', salida]);
    return readFileSync(salida);
  } finally {
    borrarSeguro(entrada);
    borrarSeguro(salida);
  }
}

/**
 * Convierte un buffer GIF o WebP animado en video MP4 compatible con gifPlayback en WhatsApp.
 */
export async function convertirAGifMp4(bufferEntrada, extEntrada = 'webp') {
  const entrada = archivoTemp(extEntrada);
  const salida = archivoTemp('mp4');
  try {
    writeFileSync(entrada, bufferEntrada);
    await ejecutarFfmpeg([
      '-y',
      '-i', entrada,
      '-movflags', 'faststart',
      '-pix_fmt', 'yuv420p',
      '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '26',
      '-an',
      salida,
    ]);
    return readFileSync(salida);
  } finally {
    borrarSeguro(entrada);
    borrarSeguro(salida);
  }
}

/**
 * Convierte un sticker animado (WebP) usando node-webpmux → GIF/MP4 compatible con WhatsApp.
 */
export async function stickerAnimadoAGif(webpBuffer) {
  // Intentamos conversión directa con FFmpeg primero
  try {
    return await convertirAGifMp4(webpBuffer, 'webp');
  } catch {
    // Fallback: extraer frames si la build de FFmpeg no soporta WebP animado de entrada
    const img = new webp.Image();
    await img.load(webpBuffer);
    if (!img.hasAnim || !img.frames || img.frames.length === 0) {
      throw new Error('Este sticker no es animado. Usa !tomedia para convertirlo a imagen.');
    }
    const dir = join(tmpdir(), `frames-${randomUUID()}`);
    mkdirSync(dir, { recursive: true });
    const salida = archivoTemp('mp4');
    try {
      const frameList = [];
      for (let i = 0; i < img.frames.length; i++) {
        const frameBuf = await img.save(i);
        const pngFrame = await stickerAImagen(frameBuf);
        const fp = join(dir, `frame_${String(i).padStart(4, '0')}.png`);
        writeFileSync(fp, pngFrame);
        frameList.push(fp);
      }
      await ejecutarFfmpeg([
        '-y',
        '-framerate', '12',
        '-i', join(dir, 'frame_%04d.png'),
        '-movflags', 'faststart',
        '-pix_fmt', 'yuv420p',
        '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
        '-c:v', 'libx264',
        '-preset', 'veryfast',
        '-crf', '26',
        '-an',
        salida,
      ]);
      return readFileSync(salida);
    } finally {
      borrarSeguro(salida);
      try {
        for (const f of readdirSync(dir)) unlinkSync(join(dir, f));
      } catch {
        // ignorar
      }
    }
  }
}
