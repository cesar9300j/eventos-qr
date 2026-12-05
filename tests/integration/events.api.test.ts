import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

describe('API de Eventos', () => {
  let createdEventId: number;

  it('POST /api/events - debe crear un evento (201)', async () => {
    const response = await request(app)
      .post('/api/events')
      .send({
        title: 'Concierto de Prueba',
        description: 'Un evento para probar la API',
        event_date: new Date().toISOString(),
        location: 'Estadio de Prueba',
        capacity: 500,
        status: 'published',
      });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Concierto de Prueba');
    createdEventId = response.body.id;
  });

  it('POST /api/events - debe rechazar datos inválidos (400)', async () => {
    const response = await request(app)
      .post('/api/events')
      .send({ title: '' }); // Faltan datos obligatorios

    expect(response.status).toBe(400);
  });

  it('GET /api/events - debe listar eventos (200)', async () => {
    const response = await request(app).get('/api/events');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('GET /api/events/:id - debe obtener un evento por ID (200)', async () => {
    const response = await request(app).get(`/api/events/${createdEventId}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(createdEventId);
  });

  it('GET /api/events/:id - debe devolver 404 si no existe', async () => {
    const response = await request(app).get('/api/events/999999');
    expect(response.status).toBe(404);
  });

  it('PUT /api/events/:id - debe actualizar un evento (200)', async () => {
    const response = await request(app)
      .put(`/api/events/${createdEventId}`)
      .send({
        title: 'Concierto Actualizado',
        description: 'Descripción actualizada',
        event_date: new Date().toISOString(),
        location: 'Nueva Ubicación',
        capacity: 600,
        status: 'published',
      });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe('Concierto Actualizado');
  });

  it('PUT /api/events/:id - debe devolver 404 si no existe', async () => {
    const response = await request(app)
      .put('/api/events/999999')
      .send({
        title: 'Falso',
        description: 'Falso',
        event_date: new Date().toISOString(),
        location: 'Falso',
        capacity: 10,
        status: 'draft',
      });

    expect(response.status).toBe(404);
  });

  it('DELETE /api/events/:id - debe eliminar un evento (204)', async () => {
    const response = await request(app).delete(`/api/events/${createdEventId}`);
    expect(response.status).toBe(204);
  });

  it('DELETE /api/events/:id - debe devolver 404 si ya no existe', async () => {
    const response = await request(app).delete(`/api/events/${createdEventId}`);
    expect(response.status).toBe(404);
  });
});