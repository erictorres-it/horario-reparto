# Usar imagen oficial de Node.js LTS
FROM node:20-alpine

# Información del mantenedor
LABEL maintainer="Eric Torres"
LABEL description="Sistema de Horarios de Reparto - Multi-usuario con sincronización en tiempo real"

# Crear directorio de la aplicación
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de producción
RUN npm ci --only=production

# Copiar el resto de archivos de la aplicación
COPY . .

# Crear directorio para la base de datos con permisos
RUN mkdir -p /app/data && chmod 777 /app/data

# Exponer el puerto 3000
EXPOSE 3000

# Variables de entorno
ENV NODE_ENV=production
ENV PORT=3000

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
