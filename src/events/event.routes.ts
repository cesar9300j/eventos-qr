// ========================================
// event.routes.ts — Rutas HTTP del módulo de eventos
// ========================================
// Define los endpoints REST para eventos:
//   GET    /                   → listar eventos
//   GET    /report/by-category → reporte agrupado (H10.4)
//   GET    /:id                → obtener un evento por id
//   POST   /with-categories    → crear evento + categorías en transacción (H10.6)
//   POST   /                   → crear un evento
//   PUT    /:id                → actualizar un evento
//   DELETE /:id                → eliminar un evento

// Router: mini-aplicación de Express para agrupar rutas de un módulo.
import { Router } from 'express';
// z: librería de validación de datos.
import { z } from 'zod';
// Schemas de validación para el cuerpo de las requests:
//   - eventInputSchema: un evento normal (POST/PUT).
//   - eventWithCategoriesInputSchema: evento + categorías (POST /with-categories, H10.6).
import { eventInputSchema, eventWithCategoriesInputSchema } from './event.model.ts';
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

  // --- POST /api/events/with-categories --- (H10.6)
  // Crea un evento + sus categorías en UNA transacción (ver createWithCategories).
  // Si cualquier INSERT falla (ej: categoría inexistente → FK violation), el repo
  // hace ROLLBACK → no queda nada guardado → respondemos 400 con mensaje claro.
  //
  // IMPORTANTE: va ANTES del POST '/' (rutas específicas primero, por costumbre).
  // En este caso no hay conflicto real con '/', pero mantener el hábito es bueno.
  router.post('/with-categories', async (req, res) => {
    // 1. Validamos el body con Zod (evento + array de category_ids).
    //    Si falla, Zod tira ZodError → lo maneja el handler global → 400.
    //    (Esta línea va FUERA del try para no confundir errores de validación
    //     con errores de base de datos.)
    const input = eventWithCategoriesInputSchema.parse(req.body);

    try {
      // 2. Llamamos al repo (que hace la transacción BEGIN/COMMIT/ROLLBACK).
      const event = await events.createWithCategories(input);
      // 3. Si llegó acá, todo salió bien (COMMIT) → 201 con el evento creado.
      res.status(201).json(event);
    } catch {
      // 4. Algo falló en la transacción (el repo ya hizo ROLLBACK) → 400.
      //    Mensaje genérico: el detalle del error queda en el log de Express.
      res.status(400).json({ error: 'No se pudo crear el evento con sus categorías' });
    }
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