# 🚀 Guía de Despliegue en Render (Paso a Paso)

Esta guía te ayudará a subir tu aplicación a **Render** para que esté accesible en internet las 24 horas.

> **NOTA:** Como no tienes `git` instalado en tu sistema, usaremos el método de "Subida Manual" a GitHub.

---

## 📦 PASO 1: Preparar los Archivos

Ya he realizado las configuraciones necesarias por ti:
1. He modificado `server.js` para que funcione en la nube.
2. He creado `render.yaml` para configurar el servidor automáticamente.
3. El archivo `.gitignore` ya está listo para evitar subir archivos basura.

---

## 🐙 PASO 2: Subir a GitHub (Manual)

Necesitas una cuenta en GitHub para conectar con Render.

1. **Crear Cuenta (si no tienes):** Ve a [github.com](https://github.com) y regístrate.
2. **Crear Nuevo Repositorio:**
   - Ve a [github.com/new](https://github.com/new).
   - Nombre del repositorio: `horario-reparto`.
   - Selección: **Public** (Público).
   - **NO** marques "Add a README file" ni otras opciones.
   - Click en **Create repository**.

3. **Subir Archivos:**
   - En la pantalla siguiente, busca el enlace que dice: *"uploading an existing file"*.
   - Arrastra **TODOS** los archivos de la carpeta del proyecto a la ventana del navegador, **EXCEPTO**:
     - ❌ La carpeta `node_modules` (Esa no se sube nunca)
     - ❌ El archivo `horarios.db` (La base de datos local no se sube, se creará una nueva en la nube)
   - Espera a que se carguen.
   - En "Commit changes", escribe "Versión inicial" y dale al botón verde **Commit changes**.

---

## ☁️ PASO 3: Desplegar en Render

1. Ve a [dashboard.render.com](https://dashboard.render.com/) y crea una cuenta (puedes usar tu cuenta de GitHub).
2. Click en el botón **New +** y selecciona **Blueprint**.
3. Conecta tu cuenta de GitHub si te lo pide.
4. Selecciona el repositorio `horario-reparto` que acabas de crear.
5. Render detectará automáticamente el archivo `render.yaml` y configurará todo.
6. Dale a **Apply** o **Create Web Service**.

---

## ⚠️ AVISO IMPORTANTE: Base de Datos

Tu aplicación usa **SQLite** (un archivo local).
- En el plan **Gratuito** de Render, los archivos subidos o creados (como la base de datos) **DESAPARECEN** cada vez que el servidor se reinicia o actualizas el código.
- **Consecuencia:** Los horarios que guardes se borrarán si el servidor se reinicia (que ocurre frecuentemente en el plan gratis).
- **Solución Profesional:** Para un uso real persistente, se debería migrar a una base de datos externa (como PostgreSQL, que Render también ofrece). Pero para pruebas y demostraciones, esto funcionará.

---

## ✅ ¡Listo!

Render te dará una URL (ej: `https://horario-reparto.onrender.com`). Esa es la que podrás compartir con todos.
