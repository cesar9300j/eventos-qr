// ========================================
// create-app.ts — Arma la aplicación Express
// ========================================
// Este archivo construye la app de Express y le conecta las rutas de cada
// funcionalidad del producto. Recibe sus dependencias (el pool de la base de
// datos) como parámetro en lugar de crearlas: así las pruebas de integración
// pueden pasar la base de pruebas.

// --- IMPORTS ---
// existsSync: devuelve true si una ruta existe en disco (se usa más abajo para
// verificar si existe el build del frontend antes de servirlo).
import { existsSync } from 'node:fs';
// path: utilidades para construir rutas de archivos entre sistemas operativos.
import path from 'node:path';
// express: framework HTTP. ErrorRequestHandler: tipo del middleware de errores.
import express, { type ErrorRequestHandler } from 'express';
// ZodError: error que lanza Zod cuando la validación de datos falla.
import { ZodError } from 'zod';
// Pool: tipo del pool de conexiones de PostgreSQL (reexportado por db.ts).
import type { Pool } from '../shared/db.ts';
// logger: registra mensajes (debug / info / error) en consola.
import { logger } from '../shared/logger.ts';
// Repositorio y router de tareas (módulo de ejemplo, ya existente).
import { createTaskRepository } from '../tasks/task.repository.ts';
import { createTaskRouter } from '../tasks/task.routes.ts';
// Repositorio y router de eventos (nuestro módulo principal).
import { createEventRepository } from '../events/event.repository.ts';
import { createEventRouter } from '../events/event.routes.ts';

// Ruta a la carpeta del build del frontend (dist/web), relativa a este archivo.
// import.meta.dirname = carpeta actual (src/app). ../../dist/web => proyecto/dist/web.
const webDist = path.resolve(import.meta.dirname, '../../dist/web');

// --- MIDDLEWARE DE ERRORES ---
// Express lo llama cuando una ruta lanza un error no capturado.
// Firma obligatoria: (error, req, res, next). El "_" en _req/_next indica "no se usa".
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  // Si el error viene de Zod (validación de datos), respondemos 400 con detalles.
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Datos no válidos', issues: error.issues });
    return;
  }
  // Cualquier otro error: se registra en el log y se responde 500 genérico.
  logger.error('Error no controlado', error);
  res.status(500).json({ error: 'Error interno del servidor' });
};

// --- FÁBRICA DE LA APLICACIÓN ---
// Recibe el pool de la DB por parámetro (inyección de dependencias).
export function createApp({ pool }: { pool: Pool }) {
  // Creamos la instancia de Express.
  const app = express();

  // Oculta el header "X-Powered-By: Express" (no revela la tecnología).
  app.disable('x-powered-by');

  // Middleware para parsear cuerpos JSON (hasta 100kb). Deja el resultado en req.body.
  app.use(express.json({ limit: '100kb' }));

  // H10.4 · CORS: permite que páginas abiertas como file:// (clon/*.html) llamen a la API.
  // Sin este middleware, el navegador bloquea las peticiones por política de "mismo origen".
  app.use((req, res, next) => {
    // '*' = aceptar peticiones desde cualquier origen (válido en desarrollo)
    res.setHeader('Access-Control-Allow-Origin', '*');
    // Métodos HTTP que el servidor acepta
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    // Cabeceras que el cliente puede enviar
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    // Preflight: el navegador pregunta con OPTIONS antes de ciertas peticiones
    if (req.method === 'OPTIONS') {
      res.sendStatus(204); // 204 = sin contenido; fin del preflight
      return;
    }
    // Continuar con el siguiente middleware / ruta
    next();
  });

  // Middleware de log: registra cada petición (método + URL) en modo debug.
  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  // Endpoint de salud: sirve para verificar que el servidor y la DB responden.
  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1'); // Consulta trivial a la DB para verificar conexión
    res.json({ status: 'ok' });
  });

  // --- RUTAS DE LA API ---
  // Una línea por funcionalidad. Cuando agregues src/sales, aquí va /api/sales.
  // /api/tasks: módulo de ejemplo (tareas).
  app.use('/api/tasks', createTaskRouter(createTaskRepository(pool)));
  // /api/events: nuestro módulo principal (eventos).
  app.use('/api/events', createEventRouter(createEventRepository(pool)));

  // Cualquier otra ruta bajo /api que no esté definida arriba => 404 JSON.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // --- FRONTEND EN PRODUCCIÓN ---
  // Si existe el build del frontend (dist/web), Express sirve los archivos estáticos
  // y redirige cualquier ruta no-API a index.html (fallback de SPA).
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  // Middleware de errores al final (Express lo debe llamar después de todas las rutas).
  app.use(errorHandler);

  // Devolvemos la app lista para que la use server.ts o los tests de integración.
  return app;
}