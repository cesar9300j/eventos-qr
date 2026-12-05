import { Router } from 'express';
import { z } from 'zod';
import { eventInputSchema } from './event.model.ts';
import type { EventRepository } from './event.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createEventRouter(events: EventRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await events.list());
  });

  router.get('/:id', async (req, res) => {
    const event = await events.findById(IdParam.parse(req.params.id));
    if (!event) {
      res.status(404).json({ error: 'Evento no encontrado' });
      return;
    }
    res.json(event);
  });

  router.post('/', async (req, res) => {
    const input = eventInputSchema.parse(req.body);
    res.status(201).json(await events.create(input));
  });

  router.put('/:id', async (req, res) => {
    const event = await events.update(IdParam.parse(req.params.id), eventInputSchema.parse(req.body));
    if (!event) {
      res.status(404).json({ error: 'Evento no encontrado' });
      return;
    }
    res.json(event);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await events.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
