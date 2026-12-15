// ========================================
// event.repository.ts — Repositorio de eventos
// ========================================
// Acceso a la base de datos para el módulo de eventos.
// Expone funciones CRUD (list, findById, create, update, remove)
// y consultas agregadas (reportByCategory) usadas por H10.4.

// Pool: pool de conexiones de PostgreSQL (permite reutilizar conexiones).
import type { Pool } from '../shared/db.ts';
// Event / EventInput: tipos del modelo de evento (validados por Zod en event.model.ts).
import type { Event, EventInput } from './event.model.ts';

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
  };
}

// Tipo del repositorio devuelto por la fábrica (útil para los routers/tests).
export type EventRepository = ReturnType<typeof createEventRepository>;