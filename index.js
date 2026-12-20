// ============================================================
// ARCHIVO PRINCIPAL DEL BOT DE WHATSAPP (ESTILO DISCORD)
// Node.js 20+ | Baileys v7 (ESM) | Reconexión automática
// ============================================================

import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import http from 'http';
import readline from 'readline/promises';
import { existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

import { config } from './config.js';
import {
  cargarDB,
  guardarDB,
  guardarDBAhora,
  obtenerGrupo,
  obtenerUsuario,
  obtenerRango,
  xpParaSiguienteNivel,
} from './database/db.js';
import {
  contieneLinkGrupo,
  extraerTexto,
  normalizarJid,
  obtenerEstadoAdmin,
  obtenerNumeroJid,
} from './utils/helpers.js';
import { triviasActivas, adivinasActivos } from './juegos/estado.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Logger silencioso de Baileys para mantener limpia la consola
const logger = pino({ level: 'silent' });

// Mapas de comandos y alias cargados dinámicamente desde /comandos
const comandos = new Map();
const aliasMap = new Map();

// Estado global de conexión para el endpoint HTTP (Render / Railway 24/7)
let estadoConexion = 'iniciando';
let reconectando = false;
let seleccionAuthCache = null;

/**
 * Pregunta en terminal (PC o Termux en celular) si el usuario prefiere QR o código de 8 dígitos.
 * Si hay variables de entorno (Railway/Render) o config.js fijo, las usa automáticamente.
 */
async function obtenerModoVinculacion() {
  if (seleccionAuthCache) return seleccionAuthCache;

  const modoEnv = String(config.modoVinculacion || 'preguntar').toLowerCase().trim();
  const numEnv = String(config.numeroVinculacion || '').replace(/\D/g, '');

  // Si ya se indicó modo 'codigo' o 'pairing' con número válido
  if ((modoEnv === 'codigo' || modoEnv === 'pairing') && numEnv.length >= 8) {
    seleccionAuthCache = { modo: 'codigo', numero: numEnv };
    return seleccionAuthCache;
  }

  // Si se fijó explícitamente modo QR
  if (modoEnv === 'qr') {
    seleccionAuthCache = { modo: 'qr', numero: '' };
    return seleccionAuthCache;
  }

  // En servidores sin consola interactiva (Railway/Render) sin PHONE_NUMBER, usar QR
  if (!process.stdin.isTTY) {
    seleccionAuthCache = { modo: 'qr', numero: '' };
    return seleccionAuthCache;
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    let modo = modoEnv === 'codigo' || modoEnv === 'pairing' ? 'codigo' : '';

    if (!modo) {
      console.log('\n======================================================');
      console.log('🔐 ¿CÓMO QUIERES INICIAR SESIÓN EN WHATSAPP?');
      console.log('  [1] Código QR (escanear con la cámara)');
      console.log('  [2] Código de 8 dígitos (ideal desde tu celular, sin PC)');
      console.log('======================================================');
      const opcion = (await rl.question('Elige 1 o 2 [por defecto 1]: ')).trim();
      modo = opcion === '2' ? 'codigo' : 'qr';
    }

    if (modo === 'codigo') {
      let numero = numEnv;
      while (numero.length < 8) {
        const entrada = await rl.question(
          '\n📱 Escribe tu número con código de país (sin + ni espacios, ej: 573001234567): '
        );
        numero = entrada.replace(/\D/g, '');
        if (numero.length < 8) {
          console.log('⚠️ Número inválido. Incluye el código de país (ej: 573001234567).');
        }
      }
      seleccionAuthCache = { modo: 'codigo', numero };
      return seleccionAuthCache;
    }

    seleccionAuthCache = { modo: 'qr', numero: '' };
    return seleccionAuthCache;
  } finally {
    rl.close();
  }
}

/**
 * Conecta el bot a WhatsApp usando Baileys v7 con reconexión automática.
 */
async function iniciarBot() {
  reconectando = false;
  cargarDB();

  // Guarda credenciales de sesión en database/auth_session/
  const { state, saveCreds } = await useMultiFileAuthState(config.authDir);

  // Solo preguntar método de vinculación si aún no hay sesión registrada
  const necesitaVincular = !state.creds.registered;
  const authSeleccion = necesitaVincular
    ? await obtenerModoVinculacion()
    : { modo: 'qr', numero: '' };
  let codigoSolicitado = false;

  // Obtiene la versión más reciente de WhatsApp Web compatible
  const { version, isLatest } = await fetchLatestBaileysVersion();
  console.log(`📡 Conectando con WhatsApp Web v${version.join('.')} (última: ${isLatest ? 'sí' : 'no'})`);

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false,
    syncFullHistory: false,
  });

  // Rastrea los IDs enviados POR EL BOT para evitar bucles infinitos
  // sin bloquear los comandos que tú escribas desde tu propio teléfono.
  const mensajesDelBot = new Set();
  const sendMessageOriginal = sock.sendMessage.bind(sock);
  sock.sendMessage = async (...args) => {
    const res = await sendMessageOriginal(...args);
    const sentId = res?.key?.id;
    if (sentId) {
      mensajesDelBot.add(sentId);
      if (mensajesDelBot.size > 1000) {
        const primero = mensajesDelBot.values().next().value;
        mensajesDelBot.delete(primero);
      }
    }
    return res;
  };

  // Guardar credenciales automáticamente cuando WhatsApp las actualice
  sock.ev.on('creds.update', saveCreds);

  // Manejo de conexión, código QR, código de 8 dígitos y reconexión automática
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Si aún no está vinculado, mostrar QR o solicitar código de 8 dígitos
    if (qr) {
      if (authSeleccion.modo === 'codigo' && !sock.authState.creds.registered) {
        if (!codigoSolicitado) {
          codigoSolicitado = true;
          estadoConexion = 'esperando_codigo';
          try {
            console.log(`\n⏳ Generando código de vinculación para +${authSeleccion.numero}...`);
            const crudo = await sock.requestPairingCode(authSeleccion.numero);
            const formateado = crudo?.match(/.{1,4}/g)?.join('-') || crudo;
            console.log('\n======================================================');
            console.log(`🔑 TU CÓDIGO DE VINCULACIÓN ES:  ${formateado}`);
            console.log('======================================================');
            console.log('En tu celular abre WhatsApp:');
            console.log('1. Ajustes (o ⋮) > Dispositivos vinculados');
            console.log('2. Vincular un dispositivo');
            console.log('3. Toca "Vincular con el número de teléfono"');
            console.log(`4. Escribe el código: ${formateado}`);
            console.log('======================================================\n');
          } catch (err) {
            codigoSolicitado = false;
            console.error('❌ Error pidiendo el código de vinculación:', err.message);
            console.log('💡 Verifica que el número incluya código de país (sin + ni espacios).');
          }
        }
      } else {
        estadoConexion = 'esperando_qr';
        console.log('\n======================================================');
        console.log('📱 ESCANEA ESTE CÓDIGO QR EN TU WHATSAPP:');
        console.log('WhatsApp > Ajustes > Dispositivos vinculados > Vincular');
        console.log('======================================================\n');
        qrcode.generate(qr, { small: true });
      }
    }

/**
 * Carga todos los archivos .js de la carpeta comandos/.
 * Cada archivo debe exportar por defecto (export default { name, aliases, ... execute }).
 */
async function cargarComandos() {
  comandos.clear();
  aliasMap.clear();

  const carpeta = join(__dirname, 'comandos');
  if (!existsSync(carpeta)) {
    throw new Error('No se encontró la carpeta comandos/.');
  }

  const archivos = readdirSync(carpeta)
    .filter((f) => f.endsWith('.js'))
    .sort();

  for (const archivo of archivos) {
    const ruta = join(carpeta, archivo);
    const modulo = await import(pathToFileURL(ruta).href);
    const cmd = modulo.default;

    if (!cmd || !cmd.name || typeof cmd.execute !== 'function') {
      console.warn(`⚠️ Comando ignorado (formato inválido): ${archivo}`);
      continue;
    }

    const nombre = cmd.name.toLowerCase();
    comandos.set(nombre, cmd);

    if (Array.isArray(cmd.aliases)) {
      for (const al of cmd.aliases) {
        aliasMap.set(al.toLowerCase(), nombre);
      }
    }
  }

  console.log(`✅ Se cargaron ${comandos.size} comandos desde comandos/.`);
}

/**
 * Procesa respuestas directas para juegos activos (!trivia y !adivina).
 * Retorna true si el mensaje fue consumido por una partida.
 */
async function procesarJuegosActivos({ chatId, texto, senderId, pushName, reply }) {
  const limpio = texto.trim();

  // --- 1. TRIVIA ACTIVA (el usuario responde A, B, C o D) ---
  const trivia = triviasActivas.get(chatId);
  if (trivia && /^[abcd]$/i.test(limpio)) {
    const letras = ['A', 'B', 'C', 'D'];
    const indice = letras.indexOf(limpio.toUpperCase());

    if (indice === trivia.r) {
      if (trivia.timer) clearTimeout(trivia.timer);
      triviasActivas.delete(chatId);

      const usuario = obtenerUsuario(senderId, pushName);
      usuario.monedas += 50;
      guardarDB();

      await reply(
        `🎉 *¡CORRECTO @${obtenerNumeroJid(senderId)}!*\n` +
          `La respuesta era *${letras[trivia.r]}) ${trivia.o[trivia.r]}*.\n` +
          `Ganaste *+50 ${config.monedaSimbolo} ${config.monedaNombre}*!`,
        [senderId]
      );
      return true;
    } else {
      trivia.intentos = (trivia.intentos || 0) + 1;
      await reply(
        `❌ Respuesta incorrecta, @${obtenerNumeroJid(senderId)}. ¡Sigan intentando antes de que se acabe el tiempo!`,
        [senderId]
      );
      return true;
    }
  }

  // --- 2. ADIVINA EL NÚMERO ACTIVO (1 al 100) ---
  const adivina = adivinasActivos.get(chatId);
  if (adivina && /^\d{1,3}$/.test(limpio)) {
    const intento = parseInt(limpio, 10);
    if (intento < 1 || intento > 100) return false;

    adivina.intentos += 1;

    if (intento === adivina.numero) {
      adivinasActivos.delete(chatId);
      const usuario = obtenerUsuario(senderId, pushName);
      usuario.monedas += 60;
      guardarDB();

      await reply(
        `🏆 *¡BINGO @${obtenerNumeroJid(senderId)}!*\n` +
          `Adivinaste el número secreto: *${adivina.numero}*\n` +
          `Intentos totales del grupo: *${adivina.intentos}*\n` +
          `Premio: *+60 ${config.monedaSimbolo} ${config.monedaNombre}*`,
        [senderId]
      );
      return true;
    }

    const pista = intento < adivina.numero ? '⬆️ *Más ALTO*' : '⬇️ *Más BAJO*';
    await reply(`🎯 @${obtenerNumeroJid(senderId)}, probaste *${intento}* → ${pista}`, [senderId]);
    return true;
  }

  return false;
}

/**
 * Inicia un mini servidor HTTP para monitoreo 24/7 en Render o Railway.
 */
function iniciarServidorHTTP() {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(
      JSON.stringify({
        bot: config.botName,
        estado: estadoConexion,
        comandos: comandos.size,
        uptimeSegundos: Math.floor(process.uptime()),
      })
    );
  });

  server.on('error', (err) => {
    // Si el puerto ya está ocupado en PC, no detenemos el bot
    console.warn(`ℹ️ Servidor HTTP opcional no iniciado (${err.message}). El bot seguirá funcionando.`);
  });

  server.listen(config.port, '0.0.0.0', () => {
    console.log(`🌐 Servidor de estado activo en http://0.0.0.0:${config.port}`);
  });
}

/**
 * Conecta el bot a WhatsApp usando Baileys v7 con reconexión automática.
 */
async function iniciarBot() {
  reconectando = false;
  cargarDB();

  // Guarda credenciales de sesión en database/auth_session/
  const { state, saveCreds } = await useMultiFileAuthState(config.authDir);

  // Obtiene la versión más reciente de WhatsApp Web compatible
  const { version, isLatest } = await fetchLatestBaileysVersion();
  console.log(`📡 Conectando con WhatsApp Web v${version.join('.')} (última: ${isLatest ? 'sí' : 'no'})`);

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false,
    syncFullHistory: false,
  });

  // Rastrea los IDs enviados POR EL BOT para evitar bucles infinitos
  // sin bloquear los comandos que tú escribas desde tu propio teléfono.
  const mensajesDelBot = new Set();
  const sendMessageOriginal = sock.sendMessage.bind(sock);
  sock.sendMessage = async (...args) => {
    const res = await sendMessageOriginal(...args);
    const sentId = res?.key?.id;
    if (sentId) {
      mensajesDelBot.add(sentId);
      if (mensajesDelBot.size > 1000) {
        const primero = mensajesDelBot.values().next().value;
        mensajesDelBot.delete(primero);
      }
    }
    return res;
  };

  // Guardar credenciales automáticamente cuando WhatsApp las actualice
  sock.ev.on('creds.update', saveCreds);

  // Manejo de conexión, código QR y reconexión automática
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Mostrar el código QR en la terminal (en Baileys v7 printQRInTerminal fue deprecado)
    if (qr) {
      estadoConexion = 'esperando_qr';
      console.log('\n======================================================');
      console.log('📱 ESCANEA ESTE CÓDIGO QR EN TU WHATSAPP:');
      console.log('WhatsApp > Ajustes > Dispositivos vinculados > Vincular');
      console.log('======================================================\n');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      estadoConexion = 'conectado';
      console.log(`\n✅ ¡${config.botName} está CONECTADO y listo en WhatsApp!`);
      console.log(`🤖 Prefijo: ${config.prefix} | Comandos activos: ${comandos.size}\n`);
    }

    if (connection === 'close') {
      estadoConexion = 'desconectado';
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const fueLogout = statusCode === DisconnectReason.loggedOut;

      console.log(
        `⚠️ Conexión cerrada (código: ${statusCode ?? 'desconocido'}). ${
          fueLogout ? 'Sesión cerrada desde el teléfono.' : 'Reconectando en 4 segundos...'
        }`
      );

      if (fueLogout) {
        console.log(
          `🧹 Borra la carpeta "${config.authDir}" y vuelve a iniciar el bot para escanear un QR nuevo.`
        );
      } else if (!reconectando) {
        reconectando = true;
        setTimeout(() => {
          iniciarBot().catch((err) => console.error('❌ Error al reconectar:', err));
        }, 4000);
      }
    }
  });

  // ------------------------------------------------------------
  // EVENTO DE BIENVENIDA CON FOTO (cuando alguien entra al grupo)
  // ------------------------------------------------------------
  sock.ev.on('group-participants.update', async (evento) => {
    try {
      const { id: groupId, participants, action } = evento;
      if (action !== 'add') return;

      const grupoConfig = obtenerGrupo(groupId);
      if (!grupoConfig.bienvenida) return;

      let metadata;
      try {
        metadata = await sock.groupMetadata(groupId);
      } catch {
        metadata = { subject: 'este grupo', participants: [] };
      }

      for (const participante of participants) {
        const userJid = normalizarJid(
          typeof participante === 'string' ? participante : participante.id || participante.jid
        );
        const textoBienvenida =
          `🎉 *¡BIENVENIDO/A A ${metadata.subject.toUpperCase()}!* 🎉\n\n` +
          `Hola @${obtenerNumeroJid(userJid)}, ¡qué bueno tenerte por aquí!\n` +
          `👥 Ahora somos *${metadata.participants?.length || '?'}* miembros.\n` +
          `📌 Escribe *${config.prefix}menu* para ver todo lo que puedo hacer.`;

        // Intentar obtener foto de perfil del usuario; si es privada, usar la foto del grupo
        let fotoUrl = null;
        try {
          fotoUrl = await sock.profilePictureUrl(userJid, 'image');
        } catch {
          try {
            fotoUrl = await sock.profilePictureUrl(groupId, 'image');
          } catch {
            fotoUrl = null;
          }
        }

        if (fotoUrl) {
          await sock.sendMessage(groupId, {
            image: { url: fotoUrl },
            caption: textoBienvenida,
            mentions: [userJid],
          });
        } else {
          await sock.sendMessage(groupId, {
            text: textoBienvenida,
            mentions: [userJid],
          });
        }
      }
    } catch (err) {
      console.error('❌ Error enviando bienvenida:', err.message);
    }
  });

  // ------------------------------------------------------------
  // EVENTO PRINCIPAL DE MENSAJES
  // ------------------------------------------------------------
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      try {
        if (!msg.message) continue;

        // 1. Ignorar SIEMPRE los mensajes que envió el propio bot (evita bucles infinitos)
        if (msg.key?.id && mensajesDelBot.has(msg.key.id)) continue;

        const chatId = normalizarJid(msg.key.remoteJid);
        if (!chatId || chatId === 'status@broadcast') continue;

        const esGrupo = chatId.endsWith('@g.us');

        // 2. No responder en privado si no está habilitado en config.js
        if (!esGrupo && !config.responderEnPrivado) continue;

        const texto = extraerTexto(msg.message).trim();
        const esMio = Boolean(msg.key.fromMe);

        // Si el mensaje salió de tu mismo teléfono vinculado, solo procesar comandos (!)
        // o respuestas a juegos activos (!trivia / !adivina) si está permitido en config.js
        if (esMio) {
          if (!config.permitirComandosPropios || !texto) continue;
          const esJuegoActivo = triviasActivas.has(chatId) || adivinasActivos.has(chatId);
          if (!texto.startsWith(config.prefix) && !esJuegoActivo) continue;
        }

        const botJid = normalizarJid(sock.user?.id || '');
        const botLid = normalizarJid(sock.user?.lid || '');
        const senderId = esMio
          ? botJid || normalizarJid(esGrupo ? msg.key.participant || msg.key.remoteJid : chatId)
          : normalizarJid(esGrupo ? msg.key.participant || msg.key.remoteJid : chatId);
        const pushName = msg.pushName || (esMio ? 'Owner' : 'Usuario');

        // Helper para responder citando el mensaje original
        const reply = (contenido, mentions = []) =>
          sock.sendMessage(
            chatId,
            { text: contenido, ...(mentions.length ? { mentions } : {}) },
            { quoted: msg }
          );

        // 3. Cargar metadata del grupo cuando haga falta (antilink o comandos de grupo)
        let groupMetadata = null;
        const obtenerMeta = async () => {
          if (!esGrupo) return null;
          if (!groupMetadata) {
            groupMetadata = await sock.groupMetadata(chatId);
          }
          return groupMetadata;
        };

        // 4. ANTILINK: borrar links de otros grupos de WhatsApp (solo si no es admin ni propio)
        if (esGrupo && !esMio && texto && contieneLinkGrupo(texto)) {
          const grupoConfig = obtenerGrupo(chatId);
          if (grupoConfig.antilink) {
            const meta = await obtenerMeta();
            const { esSenderAdmin, esBotAdmin } = obtenerEstadoAdmin(
              meta?.participants || [],
              senderId,
              botJid,
              botLid
            );

            if (!esSenderAdmin && esBotAdmin) {
              await sock.sendMessage(chatId, { delete: msg.key });
              await sock.sendMessage(chatId, {
                text: `🚫 @${obtenerNumeroJid(senderId)}, los enlaces de otros grupos están prohibidos aquí.`,
                mentions: [senderId],
              });
              continue; // No procesar comandos ni XP en el mensaje borrado
            }
          }
        }

        // 5. SISTEMA DE XP AUTOMÁTICO: cada mensaje da 5 XP y suma mensajes enviados
        const usuario = obtenerUsuario(senderId, pushName);
        if (!esMio) {
          usuario.mensajes += 1;
          usuario.xp += config.xpPorMensaje;
        }

        let subioNivel = false;
        while (usuario.xp >= xpParaSiguienteNivel(usuario.nivel)) {
          usuario.xp -= xpParaSiguienteNivel(usuario.nivel);
          usuario.nivel += 1;
          usuario.monedas += 25; // Pequeño bono al subir de nivel
          subioNivel = true;
        }
        guardarDB();

        if (subioNivel) {
          await sock.sendMessage(chatId, {
            text:
              `🎊 *¡SUBISTE DE NIVEL!*\n` +
              `¡Felicidades @${obtenerNumeroJid(senderId)}! Ahora eres *Nivel ${usuario.nivel}* (${obtenerRango(usuario.nivel)}).\n` +
              `Bono: *+25 ${config.monedaSimbolo} ${config.monedaNombre}*`,
            mentions: [senderId],
          });
        }

        if (!texto) continue;

        // 6. Revisar si el mensaje es una respuesta a un juego activo (!trivia o !adivina)
        if (!texto.startsWith(config.prefix)) {
          await procesarJuegosActivos({ chatId, texto, senderId, pushName, reply });
          continue;
        }

        // 7. Parsear comando y argumentos (ej: "!apostar 100")
        const sinPrefijo = texto.slice(config.prefix.length).trim();
        if (!sinPrefijo) continue;

        const partes = sinPrefijo.split(/\s+/);
        const nombreBuscado = partes[0].toLowerCase();
        const args = partes.slice(1);
        const rawArgs = sinPrefijo.slice(partes[0].length).trim();

        const nombreReal = comandos.has(nombreBuscado) ? nombreBuscado : aliasMap.get(nombreBuscado);
        if (!nombreReal) continue;

        const comando = comandos.get(nombreReal);

        // Validar si el comando requiere grupo
        if (comando.groupOnly && !esGrupo) {
          await reply('⚠️ Este comando solo funciona dentro de grupos.');
          continue;
        }

        // Validar permisos de admin si el comando lo pide
        let estadoAdmin = { esSenderAdmin: false, esBotAdmin: false };
        if (esGrupo && (comando.adminOnly || comando.botAdminOnly)) {
          const meta = await obtenerMeta();
          estadoAdmin = obtenerEstadoAdmin(meta?.participants || [], senderId, botJid, botLid);

          if (comando.adminOnly && !estadoAdmin.esSenderAdmin) {
            await reply('⛔ Solo los *administradores* del grupo pueden usar este comando.');
            continue;
          }
          if (comando.botAdminOnly && !estadoAdmin.esBotAdmin) {
            await reply('⚠️ Necesito ser *administrador* del grupo para realizar esa acción.');
            continue;
          }
        }

        // Ejecutar el comando
        console.log(`⚡ [CMD] ${esGrupo ? 'GRUPO' : 'PRIVADO'} | ${pushName}: ${texto}`);
        await comando.execute({
          sock,
          msg,
          chatId,
          senderId,
          pushName,
          args,
          rawArgs,
          esGrupo,
          botJid,
          botLid,
          botName: config.botName,
          obtenerMeta,
          estadoAdmin,
          comandos,
          reply,
        });
      } catch (err) {
        console.error('❌ Error procesando mensaje:', err);
      }
    }
  });
}

// Guardado seguro al apagar el bot (Ctrl+C o señal de Render/Railway)
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    console.log('\n💾 Guardando base de datos antes de cerrar...');
    guardarDBAhora();
    process.exit(0);
  });
}

// Arranque principal
(async () => {
  await cargarComandos();
  iniciarServidorHTTP();
  await iniciarBot();
})().catch((err) => {
  console.error('❌ Error fatal iniciando el bot:', err);
  process.exit(1);
});
