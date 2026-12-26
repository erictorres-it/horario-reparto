const express = require('express');
const cors = require('cors');
const db = require('./database');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Servir archivos estáticos (HTML, CSS, JS)

// Datos de ejemplo (inventados, solo para la demo)
const DEFAULT_DATA = [
    { id: crypto.randomUUID(), route: "Ruta 1", driver: "Conductor A", s1: "07:45", s2: "09:00", s3: "10:15", s4: "11:30", s5: "12:45", s6: "14:15", status: "pending", notes: "", deliveryTime: "" },
    { id: crypto.randomUUID(), route: "Ruta 2", driver: "Conductor B", s1: "08:00", s2: "09:15*", s3: "10:30*", s4: "11:45*", s5: "12:45", s6: "14:00 / 15:30", status: "pending", notes: "", deliveryTime: "" },
    { id: crypto.randomUUID(), route: "Ruta 3", driver: "Conductor C", s1: "08:00", s2: "09:30", s3: "10:45", s4: "12:00", s5: "13:15", s6: "14:30", status: "pending", notes: "", deliveryTime: "" },
    { id: crypto.randomUUID(), route: "Ruta 4", driver: "Conductor D", s1: "08:00**", s2: "09:30", s3: "11:00**", s4: "12:30", s5: "14:15", s6: "--", status: "pending", notes: "", deliveryTime: "" },
    { id: crypto.randomUUID(), route: "Ruta 5", driver: "Conductor E", s1: "08:15", s2: "09:30", s3: "10:45", s4: "12:00", s5: "13:30", s6: "15:00", status: "pending", notes: "", deliveryTime: "" },
    { id: crypto.randomUUID(), route: "Ruta 6", driver: "Conductor F", s1: "08:00", s2: "10:00", s3: "12:00", s4: "14:30", s5: "--", s6: "--", status: "pending", notes: "", deliveryTime: "" },
    { id: crypto.randomUUID(), route: "Ruta 7", driver: "Conductor G / Conductor H", s1: "07:30", s2: "08:45", s3: "10:00", s4: "11:15", s5: "12:30", s6: "13:45 / 15:00", status: "pending", notes: "⚠️ Alternado: 1ª Conductor G, 2ª Conductor H, 3ª Conductor G...", deliveryTime: "" },
    { id: crypto.randomUUID(), route: "Ruta 8", driver: "Por asignar", s1: "08:30", s2: "10:00", s3: "11:30", s4: "13:00", s5: "--", s6: "--", status: "pending", notes: "", deliveryTime: "" },
];

// Inicializar base de datos con datos por defecto
db.initializeDefaultData(DEFAULT_DATA);

// ==================== API ENDPOINTS ====================

// GET /api/routes - Obtener todas las rutas
app.get('/api/routes', (req, res) => {
    try {
        const routes = db.getAllRoutes();
        res.json(routes);
    } catch (error) {
        console.error('Error al obtener rutas:', error);
        res.status(500).json({ error: 'Error al obtener rutas' });
    }
});

// GET /api/routes/:id - Obtener una ruta específica
app.get('/api/routes/:id', (req, res) => {
    try {
        const route = db.getRouteById(req.params.id);
        if (route) {
            res.json(route);
        } else {
            res.status(404).json({ error: 'Ruta no encontrada' });
        }
    } catch (error) {
        console.error('Error al obtener ruta:', error);
        res.status(500).json({ error: 'Error al obtener ruta' });
    }
});

// POST /api/routes - Crear nueva ruta
app.post('/api/routes', (req, res) => {
    try {
        const newRoute = {
            id: crypto.randomUUID(),
            ...req.body
        };

        const success = db.createRoute(newRoute);
        if (success) {
            res.status(201).json(newRoute);
        } else {
            res.status(500).json({ error: 'Error al crear ruta' });
        }
    } catch (error) {
        console.error('Error al crear ruta:', error);
        res.status(500).json({ error: 'Error al crear ruta' });
    }
});

// PUT /api/routes/:id - Actualizar ruta existente
app.put('/api/routes/:id', (req, res) => {
    try {
        const success = db.updateRoute(req.params.id, req.body);
        if (success) {
            const updatedRoute = db.getRouteById(req.params.id);
            res.json(updatedRoute);
        } else {
            res.status(404).json({ error: 'Ruta no encontrada' });
        }
    } catch (error) {
        console.error('Error al actualizar ruta:', error);
        res.status(500).json({ error: 'Error al actualizar ruta' });
    }
});

// DELETE /api/routes/:id - Eliminar ruta
app.delete('/api/routes/:id', (req, res) => {
    try {
        const success = db.deleteRoute(req.params.id);
        if (success) {
            res.json({ message: 'Ruta eliminada correctamente' });
        } else {
            res.status(404).json({ error: 'Ruta no encontrada' });
        }
    } catch (error) {
        console.error('Error al eliminar ruta:', error);
        res.status(500).json({ error: 'Error al eliminar ruta' });
    }
});

// GET /api/lastUpdate - Obtener timestamp de última actualización
app.get('/api/lastUpdate', (req, res) => {
    try {
        const lastUpdate = db.getLastUpdate();
        res.json({ lastUpdate });
    } catch (error) {
        console.error('Error al obtener última actualización:', error);
        res.status(500).json({ error: 'Error al obtener última actualización' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🚀 Servidor Horario Reparto                        ║
║                                                       ║
║   Puerto: ${PORT}                                        ║
║   URL: http://localhost:${PORT}                         ║
║                                                       ║
║   API Endpoints:                                      ║
║   • GET    /api/routes                                ║
║   • GET    /api/routes/:id                            ║
║   • POST   /api/routes                                ║
║   • PUT    /api/routes/:id                            ║
║   • DELETE /api/routes/:id                            ║
║   • GET    /api/lastUpdate                            ║
║                                                       ║
║   Desarrollado por Eric Torres                        ║
║   Datos de ejemplo                                    ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});
