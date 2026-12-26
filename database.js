const Database = require('better-sqlite3');
const path = require('path');

// Crear o abrir la base de datos
const db = new Database(path.join(__dirname, 'horarios.db'));

// Crear tabla si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS routes (
    id TEXT PRIMARY KEY,
    route TEXT NOT NULL,
    driver TEXT NOT NULL,
    s1 TEXT,
    s2 TEXT,
    s3 TEXT,
    s4 TEXT,
    s5 TEXT,
    s6 TEXT,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    deliveryTime TEXT,
    updatedAt INTEGER DEFAULT (strftime('%s', 'now'))
  )
`);

// Funciones de base de datos
const db_functions = {
    // Obtener todas las rutas
    getAllRoutes: () => {
        const stmt = db.prepare('SELECT * FROM routes ORDER BY route');
        return stmt.all();
    },

    // Obtener una ruta por ID
    getRouteById: (id) => {
        const stmt = db.prepare('SELECT * FROM routes WHERE id = ?');
        return stmt.get(id);
    },

    // Crear nueva ruta
    createRoute: (route) => {
        const stmt = db.prepare(`
      INSERT INTO routes (id, route, driver, s1, s2, s3, s4, s5, s6, status, notes, deliveryTime, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%s', 'now'))
    `);

        const result = stmt.run(
            route.id,
            route.route,
            route.driver,
            route.s1 || '',
            route.s2 || '',
            route.s3 || '',
            route.s4 || '',
            route.s5 || '',
            route.s6 || '',
            route.status || 'pending',
            route.notes || '',
            route.deliveryTime || ''
        );

        return result.changes > 0;
    },

    // Actualizar ruta existente
    updateRoute: (id, route) => {
        const stmt = db.prepare(`
      UPDATE routes 
      SET route = ?, driver = ?, s1 = ?, s2 = ?, s3 = ?, s4 = ?, s5 = ?, s6 = ?, 
          status = ?, notes = ?, deliveryTime = ?, updatedAt = strftime('%s', 'now')
      WHERE id = ?
    `);

        const result = stmt.run(
            route.route,
            route.driver,
            route.s1 || '',
            route.s2 || '',
            route.s3 || '',
            route.s4 || '',
            route.s5 || '',
            route.s6 || '',
            route.status || 'pending',
            route.notes || '',
            route.deliveryTime || '',
            id
        );

        return result.changes > 0;
    },

    // Eliminar ruta
    deleteRoute: (id) => {
        const stmt = db.prepare('DELETE FROM routes WHERE id = ?');
        const result = stmt.run(id);
        return result.changes > 0;
    },

    // Inicializar con datos por defecto
    initializeDefaultData: (defaultData) => {
        const count = db.prepare('SELECT COUNT(*) as count FROM routes').get();

        if (count.count === 0) {
            console.log('Inicializando base de datos con datos por defecto...');
            const insertMany = db.transaction((routes) => {
                for (const route of routes) {
                    db_functions.createRoute(route);
                }
            });
            insertMany(defaultData);
            console.log(`✓ ${defaultData.length} rutas insertadas`);
        }
    },

    // Obtener timestamp de última actualización
    getLastUpdate: () => {
        const stmt = db.prepare('SELECT MAX(updatedAt) as lastUpdate FROM routes');
        const result = stmt.get();
        return result.lastUpdate || 0;
    }
};

module.exports = db_functions;
