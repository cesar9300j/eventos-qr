import type { Pool } from '../shared/db.ts';
import type { Event, EventInput } from './event.model.ts';

type EventRow = {
  id: number;
  title: string;
  description: string | null;
  event_date: Date;
  location: string;
  capacity: number;
  status: string;
};

const COLUMNS = 'id, title, description, event_date, location, capacity, status';

function toEvent(row: EventRow): Event {
  return { 
    id: row.id, 
    title: row.title, 
    description: row.description, 
    event_date: row.event_date, 
    location: row.location, 
    capacity: row.capacity, 
    status: row.status 
  };
}

export function createEventRepository(pool: Pool) {
  return {
    async list(): Promise<Event[]> {
      const { rows } = await pool.query<EventRow>(
        `SELECT ${COLUMNS} FROM events ORDER BY event_date DESC, id DESC LIMIT 500`,
      );
      return rows.map(toEvent);
    },

    async findById(id: number): Promise<Event | null> {
      const { rows } = await pool.query<EventRow>(`SELECT ${COLUMNS} FROM events WHERE id = $1`, [id]);
      const row = rows[0];
      return row ? toEvent(row) : null;
    },

    async create(input: EventInput): Promise<Event> {
      const { rows } = await pool.query<EventRow>(
        `INSERT INTO events (title, description, event_date, location, capacity, status) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
        [input.title, input.description, input.event_date, input.location, input.capacity, input.status],
      );
      return toEvent(rows[0]!);
    },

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

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM events WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type EventRepository = ReturnType<typeof createEventRepository>;
