# Imagen oficial de Node.js 20 con FFmpeg para Render / Railway 24/7
FROM node:20-bookworm-slim

# Instalar FFmpeg y fuentes básicas para stickers, GIFs y !sticker texto
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Instalar dependencias primero (aprovecha caché de Docker)
COPY package*.json ./
RUN npm install --omit=dev

# Copiar el código del bot
COPY . .

# Asegurar carpeta de base de datos y sesión
RUN mkdir -p database/auth_session

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
