// Datos de prueba de NexoLIVE (historia H10.3).
// Ejecuta: npm run seed
//
// Genera exactamente 10.000 registros distribuidos entre las
// seis tablas del modelo. Los datos se generan mediante
// generate_series de PostgreSQL.
//
// El proceso es transaccional: si falla alguna operación,
// se revierten los cambios.

import pg from 'pg';

const url = process.env.DATABASE_URL;

if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const EXPECTED_COUNTS = {
  events: 100,
  attendees: 5_190,
  categories: 10,
  event_categories: 200,
  tickets: 3_000,
  validations: 1_500,
} as const;

const TOTAL_RECORDS = Object.values(EXPECTED_COUNTS).reduce(
  (total, count) => total + count,
  0,
);

const TICKETS_PER_EVENT =
  EXPECTED_COUNTS.tickets / EXPECTED_COUNTS.events;

if (
  TOTAL_RECORDS !== 10_000 ||
  !Number.isInteger(TICKETS_PER_EVENT)
) {
  throw new Error('La distribución de registros del seed no es válida.');
}

const client = new pg.Client({ connectionString: url });
let transactionStarted = false;

try {
  await client.connect();

  await client.query('BEGIN');
  transactionStarted = true;

  // 1. Limpiar los datos anteriores y reiniciar los IDs.
  // Se incluyen todas las tablas relacionadas por claves foráneas.
  await client.query(`
    TRUNCATE TABLE
      validations,
      tickets,
      event_categories,
      events,
      attendees,
      categories
    RESTART IDENTITY
  `);

  // 2. Crear 100 eventos.
  // Los primeros 50 son eventos pasados y los otros 50 futuros.
  await client.query(
    `
      INSERT INTO events (
        title,
        description,
        event_date,
        location,
        capacity,
        status
      )
      SELECT
        'Evento de prueba ' || lpad(n::text, 3, '0'),
        'Descripción de prueba para el evento ' || n::text,
        CASE
          WHEN n <= 50 THEN now() - n * INTERVAL '1 day'
          ELSE now() + (n - 50) * INTERVAL '1 day'
        END,
        'Sede de prueba ' || (((n - 1) % 20) + 1)::text,
        100,
        CASE
          WHEN n <= 50 THEN 'completed'
          ELSE 'published'
        END
      FROM generate_series(1, $1::int) AS series(n)
    `,
    [EXPECTED_COUNTS.events],
  );

  // 3. Crear 5.190 asistentes.
  // Los correos electrónicos son únicos.
  await client.query(
    `
      INSERT INTO attendees (full_name, email)
      SELECT
        'Asistente de prueba ' || lpad(n::text, 5, '0'),
        'asistente' || lpad(n::text, 5, '0') || '@nexolive.test'
      FROM generate_series(1, $1::int) AS series(n)
    `,
    [EXPECTED_COUNTS.attendees],
  );

  // 4. Crear 10 categorías.
  await client.query(
    `
      INSERT INTO categories (name)
      SELECT
        'Categoría de prueba ' || lpad(n::text, 2, '0')
      FROM generate_series(1, $1::int) AS series(n)
    `,
    [EXPECTED_COUNTS.categories],
  );

  // 5. Asociar dos categorías diferentes a cada evento.
  // Esto genera 200 registros en la tabla intermedia.
  await client.query(`
    INSERT INTO event_categories (event_id, category_id)
    SELECT
      e.id,
      c.id
    FROM events AS e
    JOIN categories AS c
      ON c.id = ((e.id - 1) % 10) + 1

    UNION ALL

    SELECT
      e.id,
      c.id
    FROM events AS e
    JOIN categories AS c
      ON c.id = ((e.id + 3) % 10) + 1
  `);

  // 6. Crear 3.000 entradas.
  // Cada evento recibe 30 entradas.
  // Cada asistente recibe como máximo una entrada por evento.
  // Los QR y las combinaciones evento-asistente son únicos.
  await client.query(
    `
      INSERT INTO tickets (
        event_id,
        attendee_id,
        qr_code,
        status,
        issued_at
      )
      SELECT
        e.id,
        a.id,
        'NEXOLIVE-QR-' || lpad(a.id::text, 8, '0'),
        CASE
          WHEN e.event_date < now() THEN 'used'
          ELSE 'issued'
        END,
        LEAST(
          now() - INTERVAL '1 day',
          e.event_date - INTERVAL '7 days'
        )
      FROM attendees AS a
      JOIN events AS e
        ON e.id = ((a.id - 1) / $2::int) + 1
      WHERE a.id <= $1::int
    `,
    [
      EXPECTED_COUNTS.tickets,
      TICKETS_PER_EVENT,
    ],
  );

  // 7. Crear 1.500 validaciones.
  // Se genera una validación por cada entrada de los 50 eventos pasados.
  await client.query(`
    INSERT INTO validations (
      ticket_id,
      validated_at,
      result
    )
    SELECT
      t.id,
      e.event_date + INTERVAL '2 hours',
      'valid'
    FROM tickets AS t
    JOIN events AS e
      ON e.id = t.event_id
    WHERE e.event_date < now()
  `);

  // 8. Comprobar los registros generados antes de confirmar la transacción.
  const countResult = await client.query<{
    table_name: string;
    row_count: number;
  }>(`
    SELECT 'events' AS table_name, COUNT(*)::int AS row_count
    FROM events

    UNION ALL

    SELECT 'attendees', COUNT(*)::int
    FROM attendees

    UNION ALL

    SELECT 'categories', COUNT(*)::int
    FROM categories

    UNION ALL

    SELECT 'event_categories', COUNT(*)::int
    FROM event_categories

    UNION ALL

    SELECT 'tickets', COUNT(*)::int
    FROM tickets

    UNION ALL

    SELECT 'validations', COUNT(*)::int
    FROM validations
  `);

  const actualCounts: Record<string, number> = {};

  for (const row of countResult.rows) {
    actualCounts[row.table_name] = row.row_count;
  }

  for (const [tableName, expectedCount] of Object.entries(
    EXPECTED_COUNTS,
  )) {
    const actualCount = actualCounts[tableName];

    if (actualCount !== expectedCount) {
      throw new Error(
        `Cantidad incorrecta en ${tableName}: ` +
        `esperados ${expectedCount}, encontrados ${actualCount}.`,
      );
    }
  }

  const actualTotal = countResult.rows.reduce(
    (total, row) => total + row.row_count,
    0,
  );

  if (actualTotal !== TOTAL_RECORDS) {
    throw new Error(
      `Total incorrecto: se esperaban ${TOTAL_RECORDS}, ` +
      `pero se encontraron ${actualTotal}.`,
    );
  }

  // 9. Confirmar todos los cambios.
  await client.query('COMMIT');
  transactionStarted = false;

  console.log('\nSeed de NexoLIVE completado correctamente.');

  for (const row of countResult.rows) {
    console.log(`- ${row.table_name}: ${row.row_count}`);
  }

  console.log(`TOTAL: ${actualTotal.toLocaleString('es-VE')} registros.`);
} catch (error) {
  if (transactionStarted) {
    await client.query('ROLLBACK').catch(() => undefined);
  }

  const message =
    error instanceof Error ? error.message : String(error);

  console.error('No se pudieron cargar los datos:', message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
