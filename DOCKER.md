# 🐳 Despliegue con Docker - Horario de Reparto

## 📋 Requisitos Previos

- **Docker Desktop** instalado ([Descargar aquí](https://www.docker.com/products/docker-desktop))
- O **Docker Engine** en Linux/VM

## 🚀 Opción 1: Despliegue Rápido con Docker Compose (Recomendado)

### Paso 1: Construir y ejecutar

```bash
docker-compose up -d
```

Eso es todo! La aplicación estará disponible en `http://localhost:3000`

### Comandos útiles

```bash
# Ver logs
docker-compose logs -f

# Detener la aplicación
docker-compose down

# Reiniciar
docker-compose restart

# Ver estado
docker-compose ps

# Reconstruir después de cambios
docker-compose up -d --build
```

---

## 🔧 Opción 2: Usando Docker directamente

### Paso 1: Construir la imagen

```bash
docker build -t horario-reparto:latest .
```

### Paso 2: Ejecutar el contenedor

```bash
docker run -d \
  --name horario-reparto \
  -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  horario-reparto:latest
```

### Comandos útiles

```bash
# Ver logs
docker logs -f horario-reparto

# Detener
docker stop horario-reparto

# Iniciar
docker start horario-reparto

# Eliminar contenedor
docker rm -f horario-reparto

# Ver contenedores activos
docker ps
```

---

## 🖥️ Despliegue en Máquina Virtual

### Preparación de la VM

1. **Instalar Docker en la VM**

   **Ubuntu/Debian:**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   ```

   **CentOS/RHEL:**
   ```bash
   sudo yum install -y docker
   sudo systemctl start docker
   sudo systemctl enable docker
   ```

2. **Instalar Docker Compose**
   ```bash
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

### Transferir archivos a la VM

**Opción A: SCP**
```bash
scp -r ./horario-reparto usuario@IP_VM:/home/usuario/horario-reparto
```

**Opción B: Git**
```bash
# En la VM
git clone https://github.com/tu-usuario/horario-reparto.git
cd horario-reparto
```

### Ejecutar en la VM

```bash
cd /home/usuario/horario-reparto
docker-compose up -d
```

### Acceder desde otros dispositivos

La aplicación estará disponible en:
- Desde la VM: `http://localhost:3000`
- Desde la red: `http://IP_DE_LA_VM:3000`

---

## 🔒 Configuración de Firewall (VM)

### Ubuntu/Debian (UFW)
```bash
sudo ufw allow 3000/tcp
sudo ufw reload
```

### CentOS/RHEL (firewalld)
```bash
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

---

## 💾 Persistencia de Datos

Los datos se guardan en el directorio `./data/` que está montado como volumen.

**Backup de la base de datos:**
```bash
# Copiar base de datos
cp ./data/horarios.db ./backup/horarios-$(date +%Y%m%d).db

# Restaurar desde backup
cp ./backup/horarios-20260210.db ./data/horarios.db
docker-compose restart
```

---

## 🔄 Actualización de la Aplicación

1. **Detener contenedor**
   ```bash
   docker-compose down
   ```

2. **Actualizar código**
   ```bash
   git pull  # Si usas Git
   # O copiar archivos nuevos
   ```

3. **Reconstruir y ejecutar**
   ```bash
   docker-compose up -d --build
   ```

---

## 📊 Monitoreo

### Ver uso de recursos
```bash
docker stats horario-reparto
```

### Ver logs en tiempo real
```bash
docker-compose logs -f --tail=100
```

### Health check
```bash
curl http://localhost:3000/api/routes
```

---

## 🌐 Configuración de Dominio (Opcional)

### Con Nginx Reverse Proxy

1. **Instalar Nginx**
   ```bash
   sudo apt install nginx
   ```

2. **Configurar sitio**
   ```nginx
   # /etc/nginx/sites-available/horario-reparto
   server {
       listen 80;
       server_name horarios.tu-dominio.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

3. **Activar sitio**
   ```bash
   sudo ln -s /etc/nginx/sites-available/horario-reparto /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

---

## ✅ Verificación

- [ ] Docker instalado (`docker --version`)
- [ ] Docker Compose instalado (`docker-compose --version`)
- [ ] Imagen construida (`docker images | grep horario`)
- [ ] Contenedor corriendo (`docker ps | grep horario`)
- [ ] Aplicación accesible (`curl http://localhost:3000`)
- [ ] Datos persistentes (verificar `./data/horarios.db`)

---

## 🆘 Solución de Problemas

### "Cannot connect to Docker daemon"
```bash
sudo systemctl start docker
sudo usermod -aG docker $USER
# Cerrar sesión y volver a entrar
```

### "Port 3000 already in use"
```bash
# Ver qué está usando el puerto
sudo lsof -i :3000
# O cambiar puerto en docker-compose.yml
ports:
  - "8080:3000"  # Usar puerto 8080 en lugar de 3000
```

### "Permission denied" en ./data
```bash
sudo chown -R $USER:$USER ./data
chmod 755 ./data
```

---

## 📞 Información

**Desarrollado por**: Eric Torres  
**Versión**: 2.7 (Docker)  

