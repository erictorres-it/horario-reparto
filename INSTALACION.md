# 🚀 Guía de Instalación Completa - Horario de Reparto

## ⚠️ PASO 1: Instalar Node.js (REQUERIDO)

### Windows

1. **Descargar Node.js**
   - Ir a: https://nodejs.org/
   - Descargar la versión **LTS** (recomendada)
   - Ejecutar el instalador descargado
   - Seguir el asistente (dejar opciones por defecto)
   - ✅ Marcar la opción "Automatically install necessary tools"

2. **Verificar instalación**
   - Abrir una **NUEVA** terminal PowerShell
   - Ejecutar:
     ```bash
     node --version
     npm --version
     ```
   - Deberías ver números de versión (ej: v20.11.0)

## 📦 PASO 2: Instalar Dependencias del Proyecto

1. **Abrir terminal en la carpeta del proyecto**
   - Navegar a: `la carpeta del proyecto`
   - Shift + Clic derecho → "Abrir ventana de PowerShell aquí"

2. **Instalar paquetes**
   ```bash
   npm install
   ```
   
   Esto instalará:
   - `express` - Servidor web
   - `cors` - Permitir conexiones desde navegadores
   - `better-sqlite3` - Base de datos

## ▶️ PASO 3: Iniciar el Servidor

```bash
npm start
```

Deberías ver:
```
╔═══════════════════════════════════════════════════════╗
║   🚀 Servidor Horario Reparto                        ║
║   Puerto: 3000                                        ║
║   URL: http://localhost:3000                          ║
╚═══════════════════════════════════════════════════════╝
```

## 🌐 PASO 4: Acceder a la Aplicación

### Desde tu PC
- Abrir navegador
- Ir a: `http://localhost:3000`

### Desde otros dispositivos en la misma red

1. **Obtener tu IP local**
   ```bash
   ipconfig
   ```
   Buscar "Dirección IPv4" (ej: 192.168.1.100)

2. **Compartir URL con compañeros**
   - Ellos deben ir a: `http://TU_IP:3000`
   - Ejemplo: `http://192.168.1.100:3000`

## ✅ Verificación

- [ ] Node.js instalado (`node --version` funciona)
- [ ] Dependencias instaladas (`npm install` completado)
- [ ] Servidor corriendo (`npm start` sin errores)
- [ ] Aplicación abierta en navegador
- [ ] Otros usuarios pueden acceder desde su navegador

## 🔧 Solución de Problemas

### "npm no se reconoce como comando"
- ✅ Instalar Node.js (ver PASO 1)
- ✅ Reiniciar la terminal después de instalar
- ✅ Abrir una NUEVA terminal PowerShell

### "Error: Cannot find module 'express'"
- ✅ Ejecutar `npm install` en la carpeta del proyecto

### "Puerto 3000 ya está en uso"
- ✅ Cerrar otras aplicaciones
- ✅ O cambiar puerto en `server.js` línea 6

### Otros usuarios no pueden conectarse
- ✅ Verificar que estén en la misma red WiFi
- ✅ Desactivar firewall de Windows temporalmente
- ✅ Usar la IP correcta (no "localhost")

## 📞 Soporte

Desarrollado por **Eric Torres**

---

## 🚀 BONUS: Mantener el Servidor Activo 24/7

### Opción A: Dejar PC encendida
- Ejecutar `npm start`
- Dejar la terminal abierta
- No cerrar la ventana

### Opción B: Alojar en Internet (Gratis)

1. **Render.com**
   - Crear cuenta: https://render.com
   - Subir código a GitHub
   - Conectar repositorio
   - Desplegar como "Web Service"

2. **Railway.app**
   - Crear cuenta: https://railway.app
   - Subir proyecto
   - Obtener URL pública

Con estas opciones, la app estará disponible 24/7 desde cualquier lugar.
