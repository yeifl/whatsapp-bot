import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'fs';
import { dirname } from 'path';
import { config } from '../config.js';

// Estructura base de la base de datos JSON
const DB_INICIAL = {
  usuarios: {}, // { [jid]: { id, nombre, monedas, xp, nivel, mensajes, ... } }
  grupos: {},   // { [groupJid]: { id, bienvenida, antilink, ... } }
};

let cache = null;
let saveTimeout = null;

/**
 * Crea la carpeta de la base de datos si no existe.
 */
function asegurarCarpeta(rutaArchivo) {
  const carpeta = dirname(rutaArchivo);
  if (!existsSync(carpeta)) {
    mkdirSync(carpeta, { recursive: true });
  }
}

/**
 * Carga la base de datos desde database/db.json (o la crea si no existe).
 */
export function cargarDB() {
  if (cache) return cache;
  asegurarCarpeta(config.dbPath);

  if (existsSync(config.dbPath)) {
    try {
      const contenido = readFileSync(config.dbPath, 'utf-8');
      const data = JSON.parse(contenido);
      cache = {
        usuarios: data.usuarios && typeof data.usuarios === 'object' ? data.usuarios : {},
        grupos: data.grupos && typeof data.grupos === 'object' ? data.grupos : {},
      };
    } catch (error) {
      console.error('⚠️ Error leyendo database/db.json, creando uno nuevo:', error.message);
      cache = structuredClone(DB_INICIAL);
    }
  } else {
    cache = structuredClone(DB_INICIAL);
    guardarDBAhora();
  }

  return cache;
}

/**
 * Escribe inmediatamente la base de datos de forma segura (archivo temporal + rename).
 */
export function guardarDBAhora() {
  if (!cache) return;
  asegurarCarpeta(config.dbPath);
  const tmp = `${config.dbPath}.tmp`;
  writeFileSync(tmp, JSON.stringify(cache, null, 2), 'utf-8');
  renameSync(tmp, config.dbPath);
}

/**
 * Guarda la base de datos con un pequeño retraso para evitar escrituras excesivas.
 */
export function guardarDB() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    try {
      guardarDBAhora();
    } catch (error) {
      console.error('❌ Error guardando database/db.json:', error.message);
    }
  }, 400);
}

/**
 * Obtiene un usuario por su JID; si no existe, lo registra automáticamente.
 */
export function obtenerUsuario(userId, nombre = '') {
  const db = cargarDB();
  if (!db.usuarios[userId]) {
    db.usuarios[userId] = {
      id: userId,
      nombre: nombre || 'Usuario',
      monedas: 50, // Pequeño bono inicial
      xp: 0,
      nivel: 1,
      mensajes: 0,
      lastDaily: 0,
      lastRobar: 0,
      titulos: [],        // IDs de títulos comprados en !tienda
      tituloActivo: null, // Título visible en !perfil
      pareja: null,       // JID si se casó con !casarse
      creadoEn: Date.now(),
    };
    guardarDB();
  } else if (nombre && nombre !== 'Usuario' && db.usuarios[userId].nombre !== nombre) {
    db.usuarios[userId].nombre = nombre;
  }
  return db.usuarios[userId];
}

/**
 * Devuelve todos los usuarios registrados como arreglo.
 */
export function obtenerTodosUsuarios() {
  const db = cargarDB();
  return Object.values(db.usuarios);
}

/**
 * Obtiene la configuración de un grupo; si no existe, la crea con valores por defecto.
 */
export function obtenerGrupo(groupId) {
  const db = cargarDB();
  if (!db.grupos[groupId]) {
    db.grupos[groupId] = {
      id: groupId,
      bienvenida: false,
      antilink: false,
    };
    guardarDB();
  }
  return db.grupos[groupId];
}

/**
 * Calcula cuánto XP se necesita para pasar del nivel actual al siguiente.
 */
export function xpParaSiguienteNivel(nivel) {
  return nivel * 100;
}

/**
 * Devuelve el rango visual según el nivel del usuario.
 */
export function obtenerRango(nivel) {
  if (nivel >= 30) return '⚡ Leyenda';
  if (nivel >= 20) return '👑 Maestro';
  if (nivel >= 15) return '💎 Diamante';
  if (nivel >= 10) return '🔥 Veterano';
  if (nivel >= 6) return '⭐ Experto';
  if (nivel >= 3) return '🌱 Aprendiz';
  return '🐣 Novato';
}
