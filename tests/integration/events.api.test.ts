// ========================================
// events.api.test.ts — Tests de integración de la API de eventos
// ========================================
// Prueban la API completa (Express + PostgreSQL real) usando supertest.
// Necesitan Postgres levantado y la variable TEST_DATABASE_URL apuntando a la
// base de PRUEBAS (no a la de desarrollo). El global-setup.ts hace reset antes.
//
// Incluye:
//   - Tests CRUD de eventos (Sprint 2).
//   - [H10.6] Tests de la transacción createWithCategories (COMMIT y ROLLBACK).

// describe/it/expect: framework de tests (Vitest).
//   - describe: agrupa tests relacionados.
//   - it: define un test individual.
//   - expect: verifica que un valor cumpla una condición.
import { describe, it, expect } from 'vitest';
// request: cliente HTTP para pegarle a la app Express sin abrir un puerto real.
import request from 'supertest';
// createApp: fábrica de la app Express (misma que usa el server real).
import { createApp } from '../../src/app/create-app.ts';
// createPool: fábrica del pool de PostgreSQL.
import { createPool } from '../../src/shared/db.ts';

// Pool conectado a la base de PRUEBAS (TEST_DATABASE_URL).
// El "!" dice "confío en que la variable existe" (la setea el global-setup).
const pool = createPool(process.env.TEST_DATABASE_URL!);
// App Express armada con ese pool (inyección de dependencias).
const app = createApp({ pool });

// ========================================
// CRUD de eventos (Sprint 2)
// ========================================
describe('API de Eventos', () => {
  // Guardamos el id del evento creado en el primer test para reusarlo en los
  // siguientes (GET, PUT, DELETE). Es un estado compartido entre estos tests.
  let createdEventId: number;

  // Crea un evento válido y verifica que la API responda 201 con el título.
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

  // Manda un body incompleto (solo title vacío) y verifica que Zod lo rechace con 400.
  it('POST /api/events - debe rechazar datos inválidos (400)', async () => {
    const response = await request(app)
      .post('/api/events')
      .send({ title: '' }); // Faltan datos obligatorios

    expect(response.status).toBe(400);
  });

  // Verifica que el listado devuelva 200 y un array.
  it('GET /api/events - debe listar eventos (200)', async () => {
    const response = await request(app).get('/api/events');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  // Verifica que se pueda obtener el evento recién creado por su id.
  it('GET /api/events/:id - debe obtener un evento por ID (200)', async () => {
    const response = await request(app).get(`/api/events/${createdEventId}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(createdEventId);
  });

  // Verifica que un id inexistente devuelva 404.
  it('GET /api/events/:id - debe devolver 404 si no existe', async () => {
    const response = await request(app).get('/api/events/999999');
    expect(response.status).toBe(404);
  });

  // Actualiza el evento creado y verifica que el nuevo título se guardó.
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

  // Verifica que actualizar un evento inexistente devuelva 404.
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

  // Borra el evento creado y verifica que la API responda 204 (sin contenido).
  it('DELETE /api/events/:id - debe eliminar un evento (204)', async () => {
    const response = await request(app).delete(`/api/events/${createdEventId}`);
    expect(response.status).toBe(204);
  });

  // Verifica que borrar un evento que ya no existe devuelva 404.
  it('DELETE /api/events/:id - debe devolver 404 si ya no existe', async () => {
    const response = await request(app).delete(`/api/events/${createdEventId}`);
    expect(response.status).toBe(404);
  });
});

// ========================================
// [H10.6] Transacción multi-tabla: evento + categorías
// ========================================
// Estos 2 tests prueban las DOS caras de una transacción:
//   1. COMMIT   → todo sale bien  → se guarda evento + categorías.
//   2. ROLLBACK → algo falla      → NO queda nada a medias.
describe('API de Eventos — H10.6 (transacción con categorías)', () => {

  // --- TEST 1: COMMIT (camino feliz) ---
  // Crea una categoría válida, llama al endpoint con esa categoría,
  // y verifica que se guardaron TANTO el evento COMO la relación.
  it('POST /api/events/with-categories - COMMIT: crea evento y asociación (201)', async () => {
    // 1. Creamos una categoría válida directamente en la DB de pruebas.
    //    La base de pruebas arranca vacía (global-setup hace reset), así que
    //    no hay categorías preexistentes: tenemos que crear una.
    //    Usamos `Date.now()` para que el nombre sea único (la columna `name`
    //    tiene UNIQUE, y si ya existiera un nombre igual, el INSERT fallaría).
    const catRes = await pool.query<{ id: number }>(
      `INSERT INTO categories (name) VALUES ($1) RETURNING id`,
      [`Cat Test ${Date.now()}`],
    );
    // Sacamos el id que PostgreSQL generó. El "!" le dice a TS que confío
    // en que hay una fila (RETURNING siempre devuelve una en un INSERT ok).
    const categoryId = catRes.rows[0]!.id;

    // 2. Llamamos al endpoint nuevo con un evento + esa categoría válida.
    //    El body tiene los campos de un evento normal + `category_ids: [id]`.
    const response = await request(app)
      .post('/api/events/with-categories')
      .send({
        title: 'Evento Transaccional OK',           // título del evento
        description: 'Prueba de COMMIT en H10.6',   // descripción
        event_date: new Date().toISOString(),        // fecha (hoy)
        location: 'Lugar de Prueba',                 // ubicación
        capacity: 100,                                // capacidad
        status: 'published',                          // estado
        category_ids: [categoryId],                   // id de la categoría real
      });

    // 3. Esperamos 201 (creado). Si el endpoint respondió 201 es porque hubo
    //    COMMIT: las dos tablas (events y event_categories) se llenaron.
    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Evento Transaccional OK');
    // Guardamos el id del evento creado para los siguientes pasos.
    const eventId = response.body.id;

    // 4. Verificamos DIRECTO EN LA DB que la relación evento-categoría existe.
    //    SELECT 1 es un truco para "solo ver si hay una fila" (no necesitamos
    //    las columnas). Si el COMMIT funcionó, debe haber exactamente 1 fila.
    const rel = await pool.query(
      `SELECT 1 FROM event_categories WHERE event_id = $1 AND category_id = $2`,
      [eventId, categoryId],
    );
    expect(rel.rowCount).toBe(1);

    // 5. Limpieza: borramos el evento y la categoría para no dejar basura.
    //    (event_categories tiene ON DELETE CASCADE, así que al borrar el evento
    //    la relación se borra sola. Igual borramos la categoría para dejarla 0.)
    await pool.query(`DELETE FROM events WHERE id = $1`, [eventId]);
    await pool.query(`DELETE FROM categories WHERE id = $1`, [categoryId]);
  });

  // --- TEST 2: ROLLBACK (camino triste) ---
  // Llama al endpoint con una categoría que NO existe. La FK de
  // event_categories va a fallar → el repo hace ROLLBACK → el evento
  // TAMPOCO queda en la base. Eso es lo que verifica este test.
  it('POST /api/events/with-categories - ROLLBACK: categoría inexistente (400)', async () => {
    // 1. Título único para poder buscarlo después en la DB.
    //    Si no fuera único, el SELECT del paso 4 podría encontrar un evento
    //    viejo con el mismo título y nos daría un falso positivo.
    const uniqueTitle = `Evento Rollback ${Date.now()}`;

    // 2. Llamamos al endpoint con una categoría que NO existe (999999).
    //    Secuencia esperada:
    //      BEGIN → INSERT evento ok → INSERT event_categories falla (FK) →
    //      catch → ROLLBACK → evento borrado → respuesta 400.
    const response = await request(app)
      .post('/api/events/with-categories')
      .send({
        title: uniqueTitle,
        description: 'Prueba de ROLLBACK en H10.6',
        event_date: new Date().toISOString(),
        location: 'Lugar de Prueba',
        capacity: 50,
        status: 'draft',
        category_ids: [999999],   // ← categoría inexistente, fuerza el error
      });

    // 3. Esperamos 400 (error). El catch del endpoint devolvió ese código.
    expect(response.status).toBe(400);

    // 4. VERIFICACIÓN CLAVE: buscamos el evento por su título único.
    //    Debe dar 0 filas → el ROLLBACK funcionó.
    //    Si NO hubiera transacción, el INSERT del evento habría quedado y
    //    rowCount sería 1 (evento huérfano). Este expect es lo que demuestra
    //    que la protección funciona. ←←← ESTE ES EL CORAZÓN DE H10.6
    const check = await pool.query(
      `SELECT id FROM events WHERE title = $1`,
      [uniqueTitle],
    );
    expect(check.rowCount).toBe(0);
  });
});