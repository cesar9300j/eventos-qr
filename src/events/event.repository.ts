// ========================================
// event.repository.ts — Repositorio de eventos
// ========================================
// Acceso a la base de datos para el módulo de eventos.
// Expone funciones CRUD (list, findById, create, update, remove),
// consultas agregadas (reportByCategory, H10.4) y la operación
// transaccional createWithCategories (H10.6).

// Pool: pool de conexiones de PostgreSQL (permite reutilizar conexiones).
import type { Pool } from '../shared/db.ts';
// Event / EventInput: tipos del modelo de evento (validados por Zod en event.model.ts).
// EventWithCategoriesInput: tipo del body de POST /with-categories (evento + categorías, H10.6).
import type { Event, EventInput, EventWithCategoriesInput } from './event.model.ts';

// Tipo de fila tal como viene de PostgreSQL (columnas de la tabla events).
type EventRow = {
  id: number;
  title: string;
  description: string | null;
  event_date: Date;
  location: string;
  capacity: number;
  status: string;
};

// Tipo del resultado del reporte agrupado por categoría (H10.4).
// Las columnas ya vienen con alias desde la query (categoria, eventos, tickets).
export type CategoryReport = {
  categoria: string;   // Nombre de la categoría
  eventos: number;     // Cantidad de eventos distintos en esa categoría
  tickets: number;     // Cantidad de tickets distintos de esos eventos
};

// Columnas que se piden en las consultas CRUD (evita SELECT * para ser explícitos).
const COLUMNS = 'id, title, description, event_date, location, capacity, status';

// Convierte una fila "cruda" de la DB en un objeto Event.
// EventRow -> Event (mismo shape, pero tipado).
function toEvent(row: EventRow): Event {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    event_date: row.event_date,
    location: row.location,
    capacity: row.capacity,
    status: row.status,
  };
}

// --- FÁBRICA DEL REPOSITORIO ---
// Recibe el pool por parámetro (inyección de dependencias, igual que en create-app.ts).
export function createEventRepository(pool: Pool) {
  return {
    // Lista los últimos 500 eventos ordenados por fecha descendente (los más recientes primero).
    async list(): Promise<Event[]> {
      const { rows } = await pool.query<EventRow>(
        `SELECT ${COLUMNS} FROM events ORDER BY event_date DESC, id DESC LIMIT 500`,
      );
      return rows.map(toEvent);
    },

    // Busca un evento por su id. Devuelve null si no existe.
    async findById(id: number): Promise<Event | null> {
      const { rows } = await pool.query<EventRow>(
        `SELECT ${COLUMNS} FROM events WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toEvent(row) : null;
    },

    // Crea un evento y devuelve la fila insertada (RETURNING ...).
    async create(input: EventInput): Promise<Event> {
      const { rows } = await pool.query<EventRow>(
        `INSERT INTO events (title, description, event_date, location, capacity, status)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
        [input.title, input.description, input.event_date, input.location, input.capacity, input.status],
      );
      return toEvent(rows[0]!);
    },

    // Actualiza un evento por id y devuelve la fila actualizada (o null si no existe).
    async update(id: number, input: EventInput): Promise<Event | null> {
      const { rows } = await pool.query<EventRow>(
        `UPDATE events
         SET title = $2, description = $3, event_date = $4, location = $5, capacity = $6, status = $7
         WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, input.title, input.description, input.event_date, input.location, input.capacity, input.status],
      );
      const row = rows[0];
      return row ? toEvent(row) : null;
    },

    // Elimina un evento por id. Devuelve true si borró algo, false si no existía.
    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM events WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },

    // --- H10.4 · REPORTE POR CATEGORÍA (JOIN + GROUP BY) ---
    // Devuelve, por cada categoría, cuántos eventos tiene y cuántos tickets
    // suman esos eventos. Usa JOIN entre 4 tablas y agrupación por nombre.
    async reportByCategory(): Promise<CategoryReport[]> {
      // Query con:
      //   - INNER JOIN: cada categoría con sus eventos (vía event_categories).
      //   - LEFT JOIN:  con los tickets de esos eventos (por si algún evento no tiene).
      //   - GROUP BY:   agrupa por nombre de categoría.
      //   - COUNT(DISTINCT ...): evita contar dos veces un evento/ticket si tiene 2 categorías.
      //   - ::int: castea el resultado a entero (COUNT devuelve bigint como texto).
      //   - ORDER BY tickets DESC: categorías con más tickets primero.
      const { rows } = await pool.query<CategoryReport>(
        `SELECT
           c.name                    AS categoria,
           COUNT(DISTINCT e.id)::int AS eventos,
           COUNT(DISTINCT t.id)::int AS tickets
         FROM categories c
         INNER JOIN event_categories ec ON ec.category_id = c.id
         INNER JOIN events e            ON e.id = ec.event_id
         LEFT  JOIN tickets t           ON t.event_id = e.id
         GROUP BY c.name
         ORDER BY tickets DESC`,
      );
      return rows;
    },

    // --- H10.6 · CREAR EVENTO CON CATEGORÍAS (TRANSACCIÓN) ---
    // Crea un evento en `events` y lo asocia a sus categorías en `event_categories`,
    // TODO dentro de una transacción. Si cualquier INSERT falla (por ejemplo, una
    // categoría inexistente → violación de foreign key), se hace ROLLBACK y no
    // queda nada guardado. Si todo va bien, se hace COMMIT y queda todo.
    //
    // ¿Por qué usamos client = pool.connect() en vez de pool.query()?
    // Porque una transacción necesita que TODAS las consultas vayan por la MISMA
    // conexión. pool.query() puede repartir cada consulta a una conexión distinta
    // del pool, y entonces BEGIN/COMMIT/ROLLBACK no aplicarían a todas.
    async createWithCategories(input: EventWithCategoriesInput): Promise<Event> {
      // 1. Pedimos una conexión "dedicada" al pool. Queda reservada hasta release().
      const client = await pool.connect();
      try {
        // 2. Arrancamos la transacción (borrador).
        await client.query('BEGIN');

        // 3. Insertamos el evento (igual que create(), pero con `client`, no `pool`).
        const { rows } = await client.query<EventRow>(
          `INSERT INTO events (title, description, event_date, location, capacity, status)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
          [input.title, input.description, input.event_date, input.location, input.capacity, input.status],
        );
        const eventRow = rows[0]!;  // la fila recién insertada (con su id generado)

        // 4. Por cada categoría recibida, insertamos la relación en event_categories.
        //    Si alguna categoría no existe → PostgreSQL lanza error (foreign key)
        //    → saltamos al catch → ROLLBACK → el evento tampoco queda.
        for (const categoryId of input.category_ids) {
          await client.query(
            `INSERT INTO event_categories (event_id, category_id) VALUES ($1, $2)`,
            [eventRow.id, categoryId],
          );
        }

        // 5. Todo salió bien: confirmamos la transacción (pasamos el borrador en limpio).
        await client.query('COMMIT');

        // 6. Devolvemos el evento creado (convertido a tipo Event).
        return toEvent(eventRow);
      } catch (err) {
        // 7. Algo falló: deshacemos TODO lo hecho desde BEGIN (nada queda a medias).
        await client.query('ROLLBACK');
        // 8. Re-lanzamos el error para que la ruta/Express lo maneje (ej. 500).
        throw err;
      } finally {
        // 9. Pase lo que pase, devolvemos la conexión al pool.
        //    (Sin esto, el pool se quedaría sin conexiones disponibles.)
        client.release();
      }
    },
  };
}

// Tipo del repositorio devuelto por la fábrica (útil para los routers/tests).
export type EventRepository = ReturnType<typeof createEventRepository>;