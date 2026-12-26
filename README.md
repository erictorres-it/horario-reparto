# Sistema de Horarios de Reparto - Sincronización Multi-usuario

> Versión de demostración, con nombres y horarios inventados, de una herramienta que desarrollé para coordinar el reparto de una distribuidora de recambios.

🔗 **Demo en vivo:** https://erictorres-it.github.io/horario-reparto/

## 🚀 Instalación y Uso

### Requisitos Previos
- Node.js versión 16 o superior ([Descargar aquí](https://nodejs.org/))

### Pasos de Instalación

1. **Abrir terminal en la carpeta del proyecto**
   - Clic derecho en la carpeta → "Abrir en Terminal" o "Git Bash Here"

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Iniciar el servidor**
   ```bash
   npm start
   ```

4. **Abrir en el navegador**
   - Ir a: `http://localhost:3000`
   - Compartir esta URL con tus compañeros en la misma red local

### 🌐 Acceso desde Otros Dispositivos (Red Local)

Para que otros usuarios accedan desde la misma red WiFi:

1. **Obtener tu IP local**
   - Windows: Abrir CMD y ejecutar `ipconfig`
   - Buscar "IPv4 Address" (ej: 192.168.1.100)

2. **Compartir la URL**
   - Los compañeros deben ir a: `http://TU_IP:3000`
   - Ejemplo: `http://192.168.1.100:3000`

### ✨ Características

- ✅ **Sincronización automática** cada 5 segundos
- ✅ **Multi-usuario**: Varios usuarios pueden editar simultáneamente
- ✅ **Persistencia**: Los datos se guardan en base de datos SQLite
- ✅ **Sin conflictos**: El último cambio siempre gana

### 🛠️ Comandos Útiles

```bash
# Iniciar servidor
npm start

# Detener servidor
Ctrl + C (en la terminal)

# Reinstalar dependencias
npm install
```

### 📁 Estructura de Archivos

```
horario-reparto/
├── index.html          # Interfaz de usuario
├── styles.css          # Estilos
├── script.js           # Lógica frontend (con API)
├── server.js           # Servidor Express
├── database.js         # Lógica de base de datos
├── package.json        # Configuración Node.js
├── horarios.db          # Base de datos SQLite (se crea automáticamente)
└── README.md           # Este archivo
```

### 🔧 Solución de Problemas

**Error: "Puerto 3000 ya está en uso"**
- Cerrar otras aplicaciones que usen el puerto 3000
- O cambiar el puerto en `server.js` (línea 6)

**No se conectan otros usuarios**
- Verificar que estén en la misma red WiFi
- Desactivar firewall temporalmente
- Verificar que el servidor esté corriendo

**Los cambios no se sincronizan**
- Verificar que el servidor esté corriendo
- Revisar la consola del navegador (F12) para errores
- Refrescar la página (F5)

### 🚀 Despliegue en Producción

Para alojar en internet y acceder desde cualquier lugar:

1. **Opción 1: Render.com (Gratis)**
   - Crear cuenta en [render.com](https://render.com)
   - Conectar repositorio Git
   - Desplegar como "Web Service"

2. **Opción 2: Railway.app (Gratis)**
   - Crear cuenta en [railway.app](https://railway.app)
   - Subir proyecto
   - Obtener URL pública

3. **Opción 3: VPS propio**
   - Contratar servidor (DigitalOcean, AWS, etc.)
   - Instalar Node.js
   - Ejecutar con PM2 para mantenerlo activo

### 📞 Soporte

Desarrollado por **Eric Torres**
