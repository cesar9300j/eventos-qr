// ========================================
// event.routes.ts — Rutas HTTP del módulo de eventos
// ========================================
// Define los endpoints REST para eventos:
//   GET    /                  → listar eventos
//   GET    /report/by-category → reporte agrupado (H10.4)
//   GET    /:id               → obtener un evento por id
//   POST   /                  → crear un evento
//   PUT    /:id               → actualizar un evento
//   DELETE /:id               → eliminar un evento

// Router: mini-aplicación de Express para agrupar rutas de un módulo.
import { Router } from 'express';
// z: librería de validación de datos.
import { z } from 'zod';
// Schema de validación para el cuerpo de un evento (title, event_date, etc.).
import { eventInputSchema } from './event.model.ts';
// Tipo del repositorio de eventos (para inyectarlo en el router).
import type { EventRepository } from './event.repository.ts';

// Schema del parámetro :id → lo convierte de string a número entero positivo.
const IdParam = z.coerce.number().int().positive();

// --- FÁBRICA DEL ROUTER ---
export function createEventRouter(events: EventRepository): Router {
  const router = Router();

  // --- GET /api/events ---
  // Lista todos los eventos (el repo limita a 500 los más recientes).
  router.get('/', async (_req, res) => {
    res.json(await events.list());
  });

  // --- GET /api/events/report/by-category --- (H10.4)
  // Reporte agrupado por categoría: JOIN + GROUP BY (ver event.repository.ts).
  // IMPORTANTE: esta ruta va ANTES de '/:id'. Si fuera después, Express interpretaría
  // "report" como el :id y fallaría al intentar convertirlo a número.
  router.get('/report/by-category', async (_req, res) => {
    res.json(await events.reportByCategory());
  });

  // --- GET /api/events/:id ---
  // Devuelve un evento específico. Valida el id con Zod; si no es número, 400.
  router.get('/:id', async (req, res) => {
    const event = await events.findById(IdParam.parse(req.params.id));
    if (!event) {
      res.status(404).json({ error: 'Evento no encontrado' });
      return;
    }
    res.json(event);
  });

  // --- POST /api/events ---
  // Crea un evento. Valida el body con Zod; si es válido, devuelve 201.
  router.post('/', async (req, res) => {
    const input = eventInputSchema.parse(req.body);
    res.status(201).json(await events.create(input));
  });

  // --- PUT /api/events/:id ---
  // Actualiza un evento existente. Valida id y body con Zod.
  router.put('/:id', async (req, res) => {
    const event = await events.update(
      IdParam.parse(req.params.id),
      eventInputSchema.parse(req.body),
    );
    if (!event) {
      res.status(404).json({ error: 'Evento no encontrado' });
      return;
    }
    res.json(event);
  });

  // --- DELETE /api/events/:id ---
  // Elimina un evento. 204 si lo borró; 404 si no existía.
  router.delete('/:id', async (req, res) => {
    const removed = await events.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}