# 🤖 Bot de WhatsApp Estilo Discord (Node.js + Baileys v7)

Bot completo en español con **prefijo `!`**, conexión por **código QR**, reconexión automática, stickers, dinámicas de grupo, economía, niveles XP automáticos, **22 comandos de roleplay con GIFs de anime** y herramientas de administración.

---

## 📁 Estructura del proyecto

```text
whatsapp-bot/
├── index.js                 # Archivo principal (Baileys v7, QR, XP, antilink, bienvenida, HTTP 24/7)
├── config.js                # Prefijo, nombre, dueños, tienda, economía
├── package.json             # Dependencias y scripts
├── Dockerfile               # Listo para desplegar en Render / Railway con FFmpeg
├── start.bat                # Atajo de doble clic en Windows
├── database/
│   ├── db.js                # Gestor JSON persistente (usuarios, monedas, XP, niveles, grupos)
│   ├── db.json              # Se crea automáticamente
│   └── auth_session/        # Sesión de WhatsApp (se crea al escanear el QR)
├── juegos/
│   ├── verdad_reto.js       # +100 verdades y +100 retos
│   ├── trivia_data.js       # Preguntas de cultura general (4 opciones)
│   ├── estado.js            # Partidas activas en memoria (!trivia y !adivina)
│   └── frases.js            # Chistes y piropos
├── utils/
│   ├── helpers.js           # Normalización JID/LID, menciones, admins, enlaces
│   ├── sticker.js           # FFmpeg + node-webpmux (stickers, texto, GIF, imagen)
│   └── action.js            # GIFs anime (waifu.pics / otakugifs / nekos.life)
└── comandos/                # Cada comando en su propio archivo
```

---

## 💻 Cómo instalarlo y ejecutarlo en PC (Windows / Linux / Mac)

1. Instala **Node.js 20+** y **FFmpeg** (en esta PC ya fueron instalados con `winget`).
2. Abre una terminal dentro de la carpeta del bot:
   ```bash
   cd C:\Users\yeifl\.gemini\antigravity\scratch\whatsapp-bot
   ```
3. Instala las dependencias (si no están instaladas aún):
   ```bash
   npm install
   ```
4. Inicia el bot:
   ```bash
   npm start
   ```
   *(En Windows también puedes hacer doble clic en `start.bat`)*

### 📱 Cómo escanear el código QR

1. Al ejecutar `npm start`, aparecerá un **código QR** en la terminal.
2. En tu teléfono abre **WhatsApp**.
3. Ve a **Ajustes** (o los 3 puntos `⋮` en Android) → **Dispositivos vinculados** → **Vincular un dispositivo**.
4. Escanea el QR de la terminal.
5. En segundos verás: `✅ ¡NexusBot está CONECTADO y listo en WhatsApp!`.
6. Agrégalo a un grupo (hazlo **admin** si usarás `!antilink` o `!kick`) y prueba **`!menu`**.

> **Nota:** El bot ignora sus propios mensajes y **no responde en privado** por defecto (puedes cambiar `responderEnPrivado: true` en `config.js`).

---

## ☁️ Cómo subirlo a Render o Railway para tenerlo 24/7

El proyecto ya incluye:
- **`Dockerfile`** (Node.js 20 + FFmpeg + fuentes para stickers de texto)
- **`railway.json`** (configuración automática de build Docker, healthcheck y reinicio)
- **`render.yaml`** (Blueprint listo para Render)
- **`.gitignore` y `.dockerignore`** (protegen `node_modules/`, `database/auth_session/` y `database/db.json`)

### Paso 1: Subirlo a GitHub
Crea un repositorio **privado** y vacío en [github.com/new](https://github.com/new) (por ejemplo `whatsapp-discord-bot`), luego ejecuta dentro de esta carpeta:
```powershell
git remote add origin https://github.com/TU_USUARIO/whatsapp-discord-bot.git
git push -u origin main
```

### Paso 2A: Railway (más fácil para bots con sesión persistente)
1. Entra a [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
2. Selecciona tu repositorio; Railway detectará automáticamente **`railway.json`** y **`Dockerfile`**.
3. **Muy importante (persistencia):** Ve a tu servicio → **Volumes** → crea un volumen montado en `/app/database` para que **NO se borren** la sesión QR ni `db.json` cuando reinicie el servidor.
4. Abre la pestaña **Logs**, espera a que aparezca el código QR y escanéalo desde WhatsApp.

### Paso 2B: Render
1. Entra a [render.com](https://render.com) → **New +** → **Web Service** (o **Blueprint** para usar `render.yaml` directamente) → conecta tu repo.
2. En **Language / Runtime** selecciona **Docker**.
3. Si usas plan con disco persistente, añade un **Disk** montado en `/app/database`.
   *(En plan gratuito de Render el servicio se duerme tras inactividad y borra el disco al reiniciar; para evitar que se duerma puedes hacer ping cada 5-10 min a la URL pública del bot con UptimeRobot, aunque lo ideal para no re-escanear QR es Railway con volumen.)*
4. En **Logs** aparecerá el QR para vincular tu WhatsApp.

> ⚠️ **Recomendación de seguridad:** Usa un número secundario para el bot si lo vas a tener en muchos grupos, y evita enviar spam masivo.
