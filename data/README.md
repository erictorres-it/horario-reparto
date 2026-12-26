# Directorio de Datos Persistentes

Este directorio contiene la base de datos SQLite (`horarios.db`) que almacena todos los horarios y rutas.

## Docker

Cuando uses Docker, este directorio se monta como volumen para garantizar que los datos persistan incluso si el contenedor se elimina.

## Backup

Para hacer backup de tus datos:

```bash
# Copiar base de datos
cp data/horarios.db backup/horarios-$(date +%Y%m%d).db

# Restaurar desde backup
cp backup/horarios-20260210.db data/horarios.db
```

## Nota

Este directorio está excluido del control de versiones (`.gitignore`) para evitar subir datos sensibles.
