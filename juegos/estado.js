// Estado en memoria de los juegos activos por chat (grupos)
export const triviasActivas = new Map();
export const adivinasActivos = new Map();

// Limpieza periódica de partidas expiradas
setInterval(() => {
  const ahora = Date.now();
  for (const [chatId, partida] of triviasActivas) {
    if (ahora > partida.expiraEn) {
      if (partida.timer) clearTimeout(partida.timer);
      triviasActivas.delete(chatId);
    }
  }
  for (const [chatId, partida] of adivinasActivos) {
    if (ahora > partida.expiraEn) {
      adivinasActivos.delete(chatId);
    }
  }
}, 60_000).unref();
