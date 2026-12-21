# 🤖 Kira — Bot de WhatsApp Estilo Discord

Bot completo de WhatsApp creado con **Node.js 20+**, **Baileys v7** y **FFmpeg**. Incluye stickers (imagen, video, GIF y texto), dinámicas y juegos con **+100 verdades y +100 retos**, economía, niveles **XP automáticos**, **22 comandos de roleplay con GIFs de anime**, comandos de humor y herramientas de administración de grupos.

- **Prefijo de comandos:** `!`
- **Conexión:** Código QR con reconexión automática
- **Base de datos:** JSON persistente (`database/db.json`)
- **Privacidad:** Ignora sus propios mensajes y **no responde en privado** por defecto (solo en grupos)
- **Listo para 24/7:** Incluye `Dockerfile`, `railway.json` y `render.yaml`

---

## 📋 Índice

1. [Todo lo que puede hacer el bot (lista completa de 50 comandos)](#-todo-lo-que-puede-hacer-el-bot)
2. [Cómo descargarlo e instalarlo en PC (Windows / Mac / Linux)](#-cómo-descargarlo-e-instalarlo-en-pc)
3. [Cómo descargarlo e instalarlo en Celular (Android con Termux / iPhone)](#-cómo-descargarlo-e-instalarlo-en-celular)
4. [Cómo escanear el código QR](#-cómo-escanear-el-código-qr)
5. [Cómo subirlo 24/7 a Railway o Render](#-cómo-dejarlo-247-en-railway-o-render)
6. [Personalización (`config.js`)](#-personalización)
7. [Solución de problemas frecuentes](#-solución-de-problemas-frecuentes)

---

## ✨ Todo lo que puede hacer el bot

### 📖 General
| Comando | Alias | ¿Qué hace? |
| :--- | :--- | :--- |
| `!menu` | `!ayuda`, `!help`, `!comandos` | Muestra el menú completo organizado por categorías. |

### 🎨 Stickers y multimedia
| Comando | Alias | ¿Qué hace? | Ejemplo |
| :--- | :--- | :--- | :--- |
| `!sticker` | `!s` | Convierte una imagen, video o GIF en sticker 512×512; en videos con audio añade hasta 5 s de sonido. Stickers animados de hasta 5 s y 500 KB. | Responder a un video con `!s` |
| `!sticker texto <frase>` | `!s texto` | Crea un sticker con texto personalizado sobre fondo oscuro. | `!sticker texto Hola grupo` |
| `!clip` | — | Recorta los primeros 6 segundos de un video, lo hace cuadrado y conserva el audio. Acepta videos de hasta 64 MB. | Responder a un video con `!clip` |
| `!video` | `!vid` | Reenvía un video adjunto o citado con su audio original. | Responder a un video con `!video` |
| `!togif` | — | Convierte un sticker animado citado a GIF (video MP4 en bucle). | Responder a un sticker con `!togif` |
| `!tomedia` | `!toimg` | Convierte un sticker citado a imagen PNG. | Responder a un sticker con `!tomedia` |

### 🎮 Dinámicas y juegos de grupo
| Comando | Alias | ¿Qué hace? |
| :--- | :--- | :--- |
| `!verdad` | — | Envía una pregunta aleatoria de **Verdad** (**110** preguntas divertidas y picantes pero no explícitas). |
| `!reto` | — | Envía un **Reto** aleatorio (**110** retos divertidos). |
| `!verdad_o_reto` | `!vdr` | Elige al azar **Verdad** o **Reto** y menciona a un miembro aleatorio del grupo. |
| `!vdhot [verdad\|reto]` | — | Verdad o reto coqueto para parejas adultas; cualquiera puede pasar. |
| `!ruleta` | — | Ruleta rusa de la suerte con premios en monedas y castigos. |
| `!ppt <piedra\|papel\|tijera>` | — | Piedra, papel o tijera contra el bot (ganas **+25 monedas**). |
| `!trivia` | — | Pregunta de cultura general con 4 opciones (`A/B/C/D`), **30 segundos** para responder y **+50 monedas** de premio. |
| `!adivina` | — | El bot piensa un número del **1 al 100**; da pistas (más alto / más bajo) y premia con **+60 monedas**. |
| `!top` | `!ranking`, `!lb` | Ranking global de los **5** usuarios con más mensajes enviados y los **5** con más monedas. |

### 🪙 Economía y niveles XP
- **XP automático:** Cada mensaje que envías en el grupo suma **+5 XP** automáticamente. Al alcanzar el XP necesario subes de nivel y recibes **+25 monedas** de bono.
- **Rangos automáticos:** `Novato` → `Aprendiz` → `Experto` → `Veterano` → `Diamante` → `Maestro` → `Leyenda`.

| Comando | Alias | ¿Qué hace? |
| :--- | :--- | :--- |
| `!perfil [@usuario]` | `!profile` | Muestra nivel, monedas, barra de XP, rango, título equipado, mensajes y pareja. |
| `!daily` | `!diario` | Reclama **100 monedas** gratis cada **24 horas**. |
| `!apostar <cantidad\|todo>` | `!bet` | Apuesta monedas con **50%** de probabilidad de duplicarlas o perderlas. |
| `!robar @usuario` | — | Intenta robar monedas a otro usuario (tiene tiempo de espera y riesgo de multa). |
| `!tienda` | `!shop` | Muestra todos los títulos y roles ficticios comprables con monedas. |
| `!comprar <id>` | `!buy` | Compra o equipa un título de `!tienda` (ej: `!comprar memero`). |

### 🎭 Acción / Roleplay estilo Discord (con GIF anime)
Todos funcionan como **`!comando @usuario`** y envían un **GIF de anime** + frase divertida. Si no etiquetas a nadie, la acción va dirigida al bot.

| Comando | Descripción |
| :--- | :--- |
| `!abrazo @user` | Abrazo gigante 🤗 |
| `!abrazar @user` | Abrazo fuerte 🫂 |
| `!apapachar @user` | Apapacho cariñoso 🥹 |
| `!beso @user` | Beso 😘 |
| `!cachetada @user` | Cachetada dramática ✋💥 |
| `!golpear @user` | Golpe en broma 👊🔥 |
| `!pegar @user` | Golpe estilo anime 🤕💥 |
| `!patear @user` | Patada voladora 🦵💨 |
| `!acariciar @user` | Caricia tierna 🥰 |
| `!morder @user` | Mordida en broma 😈🦷 |
| `!saludar @user` | Saludo amistoso 👋😊 |
| `!bailar @user` | Baile en grupo 💃🕺 |
| `!dormir @user` | Dormir juntos 😴💤 |
| `!llorar @user` | Llanto dramático 😭 |
| `!enojar @user` | Enojo estilo anime 😡💢 |
| `!reir @user` | Risa a carcajadas 😂🤣 |
| `!salto @user` | Salto de emoción 🦘✨ |
| `!correr @user` | Salir corriendo 🏃‍♂️💨 |
| `!cocinar @user` | Cocinar un platillo 👨‍🍳🍳 |
| `!cantar @user` | Cantar una serenata 🎤🎶 |
| `!coquetear @user` | Coqueteo juguetón y respetuoso 😉 |
| `!seducir @user` | Invitar a una cita con un guiño coqueto 😏 |
| `!bailelento @user` | Invitar a un baile lento, solo si acepta 💃🕺 |
| `!susurrar @user` | Dedicar un cumplido coqueto 🤫 |
| `!casarse @user` | Boda en broma (**se guarda en `!perfil`**) 💍 |
| `!divorciarse @user` | Divorcio en broma (**actualiza `!perfil`**) 💔 |

> *Los GIFs se obtienen de las APIs públicas `waifu.pics`, `otakugifs.xyz` y `nekos.life` (con respaldo automático si alguna falla).*

### 😂 Divertidos extra
| Comando | ¿Qué hace? |
| :--- | :--- |
| `!ship @user1 @user2` | Calcula compatibilidad amorosa con porcentaje y frase divertida. |
| `!gay @usuario` | Medidor de broma con porcentaje aleatorio (100% humor). |
| `!8ball <pregunta>` | Bola mágica que responde sí/no. |
| `!chiste` | Cuenta un chiste aleatorio. |
| `!piropo @usuario` | Envía un piropo divertido al usuario mencionado. |
| `!doxeo @usuario` | Genera datos **100% FALSOS** en broma (ciudad, IP y dispositivo inventados). |

### 🛡️ Administración de grupos
| Comando | Alias | Permisos | ¿Qué hace? |
| :--- | :--- | :--- | :--- |
| `!todos [mensaje]` | `!tagall` | Admin | Menciona a todos los miembros del grupo con un aviso. |
| `!bienvenida on\|off` | — | Admin | Activa/desactiva mensaje de bienvenida con foto al entrar alguien nuevo. |
| `!antilink on\|off` | — | Admin + Bot admin | Borra automáticamente enlaces de invitación de otros grupos (`chat.whatsapp.com/...`). |
| `!kick @usuario` | — | Admin + Bot admin | Expulsa a un usuario del grupo. |

---

## 💻 Cómo descargarlo e instalarlo en PC

### Requisitos previos
1. **Node.js 20 o superior** → https://nodejs.org (versión LTS)
2. **FFmpeg** (necesario para stickers, GIFs y `!sticker texto`):
   - **Windows (PowerShell):**
     ```powershell
     winget install --id Gyan.FFmpeg -e
     ```
   - **macOS (Homebrew):**
     ```bash
     brew install ffmpeg
     ```
   - **Linux (Ubuntu/Debian):**
     ```bash
     sudo apt update && sudo apt install -y ffmpeg
     ```
3. **Git** (opcional si descargas el ZIP desde GitHub) → https://git-scm.com

### Pasos de instalación en PC
1. **Descarga el proyecto** desde GitHub:
   - **Opción A (con Git):**
     ```bash
     git clone https://github.com/yeifl/whatsapp-bot.git
     cd whatsapp-bot
     ```
   - **Opción B (ZIP sin Git):** En GitHub pulsa el botón verde **Code → Download ZIP**, descomprímelo y abre una terminal dentro de la carpeta.
2. **Instala las dependencias:**
   ```bash
   npm install
   ```
   *(Si en Windows PowerShell te aparece bloqueo de `npm.ps1`, usa `npm.cmd install` y `npm.cmd start`.)*
3. **Verifica que todo esté listo (opcional):**
   ```bash
   npm run check
   ```
4. **Inicia el bot:**
   ```bash
   npm start
   ```
   *(En Windows también puedes hacer doble clic en `start.bat`.)*

---

## 📱 Cómo descargarlo e instalarlo en Celular

### 🤖 Android (con Termux)
> ⚠️ **Importante:** Instala **Termux desde F-Droid** (no desde Play Store, porque la versión de Play Store está desactualizada).
> Descarga oficial: https://f-droid.org/packages/com.termux/

Abre Termux y ejecuta estos pasos en orden:

1. **Actualizar paquetes e instalar Node.js, Git, FFmpeg y tmux:**
   ```bash
   pkg update && pkg upgrade -y
   pkg install nodejs-lts git ffmpeg tmux -y
   ```
2. **Descargar el bot desde GitHub:**
   ```bash
   git clone https://github.com/yeifl/whatsapp-bot.git
   cd whatsapp-bot
   ```
   *(Si tu repositorio es privado, GitHub te pedirá tu usuario y un **Personal Access Token** como contraseña.)*
3. **Instalar dependencias:**
   ```bash
   npm install
   ```
4. **Iniciar el bot dentro de una sesión persistente:**
   ```bash
   termux-wake-lock
   tmux new -s kira
   ```
   Dentro de la sesión de tmux, inicia el bot:
   ```bash
   npm start
   ```
   La primera vez, elige la vinculación **por código**. En WhatsApp ve a **Ajustes → Dispositivos vinculados → Vincular un dispositivo → Vincular con el número de teléfono** e introduce el código que muestra Termux.
5. **Dejarlo funcionando en segundo plano:** pulsa `Ctrl+B` y luego `D` para salir de tmux sin detener el bot. Puedes cambiar de aplicación o cerrar la ventana de Termux.
6. **Volver a ver los registros o detener el bot:**
   ```bash
   tmux attach -t kira
   ```
   Ya dentro de la sesión, pulsa `Ctrl+C` para detener el bot. Para salir sin detenerlo, pulsa `Ctrl+B` y luego `D`.
7. **Evitar que Android cierre Termux:**
   - En los ajustes del teléfono, configura **Ajustes → Aplicaciones → Termux → Batería → Sin restricciones** y permite la actividad en segundo plano.
   - `tmux` mantiene la sesión al salir de Termux; `termux-wake-lock` ayuda a evitar que Android suspenda el teléfono. El sistema todavía puede cerrar aplicaciones por ahorro de batería o al reiniciar el dispositivo.

### 🍎 iPhone (iOS)
iOS no permite ejecutar Node.js + FFmpeg de forma estable en segundo plano como Termux. Para usarlo desde iPhone, la mejor opción es **desplegar el bot en Railway o Render** (sección siguiente) y administrar el grupo directamente desde WhatsApp.

---

## 📷 Cómo escanear el código QR

1. Ejecuta `npm start` (en PC, Termux o en los Logs de Railway/Render).
2. Espera unos segundos hasta ver el **código QR** en pantalla.
3. Abre **WhatsApp** en el teléfono que será el bot.
4. Ve a **Ajustes** (o `⋮` en Android) → **Dispositivos vinculados** → **Vincular un dispositivo**.
5. Escanea el código QR.
6. Verás en consola:
   ```text
   ✅ ¡NexusBot está CONECTADO y listo en WhatsApp!
   ```
7. Agrega el bot a tu grupo (hazlo **admin** si vas a usar `!antilink` o `!kick`) y escribe **`!menu`**.

> **¿Cambiar de número o cerrar sesión?** Detén el bot, borra la carpeta `database/auth_session/` y vuelve a ejecutar `npm start` para escanear un QR nuevo.

---

## ☁️ Cómo dejarlo 24/7 en Railway o Render

El proyecto ya trae:
- `Dockerfile` (Node.js 20 + FFmpeg + fuentes)
- `railway.json` (configuración automática de build Docker, healthcheck y reinicio)
- `render.yaml` (Blueprint Docker para Render)
- `.gitignore` y `.dockerignore` (protegen `node_modules/`, `database/auth_session/` y `database/db.json`)

### Opción A: Railway (recomendado)
1. Crea cuenta en https://railway.app y entra a **New Project → Deploy from GitHub repo**.
2. Selecciona tu repositorio (detecta automáticamente `Dockerfile` y `railway.json`).
3. **Importante:** Ve a **Volumes** y crea un volumen montado en **`/app/database`** para que **no se borre la sesión QR ni `db.json`** cuando se reinicie el contenedor.
4. Abre **Logs**, espera el código QR y escanéalo desde WhatsApp.

### Opción B: Render
1. Crea cuenta en https://render.com y elige **New + → Web Service** (o **Blueprint** para usar `render.yaml`).
2. Selecciona tu repositorio con runtime **Docker**.
3. Si tu plan permite disco persistente, monta un **Disk** en **`/app/database`**.
   *(En plan gratuito de Render el servicio se duerme por inactividad y no conserva el disco entre reinicios; puedes usar un monitor como UptimeRobot haciendo ping a la URL HTTP `/` del bot, aunque Railway con volumen es más cómodo.)*
4. Abre **Logs** y escanea el código QR.

---

## ⚙️ Personalización

Edita [config.js](config.js) para cambiar:
- `botName`: nombre visible del bot
- `prefix`: prefijo de comandos (actualmente `!`)
- `owners`: números de dueño (sin `+` ni espacios)
- `responderEnPrivado`: `false` (solo grupos) o `true` (también responde en privado)
- `stickerPack` y `stickerAuthor`: autoría que aparece en los stickers
- `xpPorMensaje`, `dailyMonedas`, `dailyCooldownMs`, `robarCooldownMs`
- `tiendaItems`: títulos y precios de `!tienda`

---

## 🛠️ Solución de problemas frecuentes

- **El bot no responde en privado:** Es intencional por defecto. Úsalo dentro de un grupo o cambia `responderEnPrivado: true` en `config.js`.
- **Error `npm.ps1` deshabilitado en Windows PowerShell:** Usa `npm.cmd install` / `npm.cmd start`, o abre **Símbolo del sistema (CMD)** / doble clic en `start.bat`.
- **No funcionan `!sticker`, `!togif` o `!tomedia`:** Verifica que **FFmpeg** esté instalado ejecutando `ffmpeg -version`.
- **El bot no borra links ni expulsa (`!antilink`, `!kick`):** Asegúrate de darle permiso de **administrador** al bot en el grupo.
- **No se ven los GIFs en comandos de acción:** Requiere conexión a internet y FFmpeg. Si una API pública está caída, el bot cambia automáticamente a la siguiente o envía solo el texto.
- **Se cerró la sesión de WhatsApp (`401` / `loggedOut`):** Borra `database/auth_session/` y reinicia el bot para escanear el QR otra vez.
- **Recomendación de seguridad:** Usa un número secundario para el bot si estará en muchos grupos y evita abusar del spam para cuidar tu cuenta.

---

## 📂 Estructura del proyecto

```text
├── index.js                 # Archivo principal (Baileys v7, QR, XP, antilink, bienvenida, HTTP)
├── config.js                # Configuración general y tienda
├── package.json             # Dependencias y scripts
├── Dockerfile               # Contenedor 24/7 con Node 20 + FFmpeg
├── railway.json             # Configuración para Railway
├── render.yaml              # Blueprint para Render
├── start.bat                # Lanzador rápido en Windows
├── scripts/check.js         # Script de verificación automática
├── database/
│   ├── db.js                # Base de datos JSON persistente
│   ├── db.json              # Se genera automáticamente (ignorado en Git)
│   └── auth_session/        # Sesión de WhatsApp (ignorada en Git)
├── juegos/
│   ├── verdad_reto.js       # 110 verdades y 110 retos
│   ├── trivia_data.js       # 30 preguntas de cultura general
│   ├── estado.js            # Partidas activas (!trivia y !adivina)
│   └── frases.js            # Chistes y piropos
├── utils/
│   ├── helpers.js           # JID/LID, menciones, admins y validación de links
│   ├── sticker.js           # Stickers, texto, GIF y PNG con FFmpeg + node-webpmux
│   └── action.js            # GIFs anime para los 22 comandos de roleplay
└── comandos/                # 50 comandos (un archivo por comando)
```
