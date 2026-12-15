// ========================================
// scripts/bench-flat-vs-postgres.ts — Benchmark H5.4 (Bonus)
// ========================================
// Compara la misma búsqueda de texto en dos motores:
//   1. Archivo plano JSON (leer todo el archivo + búsqueda lineal).
//   2. PostgreSQL con índice GIN de trigramas (creado en H10.5).
//
// Esta versión corrige la primera medición:
//   - Usa 100.000 registros (con 10.000 el índice casi no se nota).
//   - Hace un "warm-up" (una pasada sin cronómetro) para que la conexión
//     a PostgreSQL y la caché del archivo estén calientes antes de medir.
//   - La conclusión es dinámica: dice quién ganó de verdad.
//   - Incluye EXPLAIN ANALYZE como evidencia del uso del índice GIN.

// fs: módulo nativo de Node.js para leer y escribir archivos.
import fs from 'node:fs';
// path: módulo nativo para construir rutas de archivos.
import path from 'node:path';
// createPool: fábrica del pool de conexiones a PostgreSQL.
import { createPool } from '../src/shared/db.ts';

// Cargamos las variables de entorno desde .env (DATABASE_URL).
try {
  process.loadEnvFile('.env');
} catch {
  // Si no existe .env, seguimos con las variables del entorno.
}

// Leemos DATABASE_URL y verificamos que exista.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('Falta DATABASE_URL en el archivo .env');
}

// Creamos el pool de conexiones.
const pool = createPool(databaseUrl);

// Ruta del archivo plano JSON temporal.
const tmpJsonPath = path.join('tmp', 'events-flat.json');

// Ruta del documento con la tabla comparativa.
const docsMdPath = path.join('docs', 'archivo-plano-vs-postgresql.md');

// 100.000 registros: con este volumen el índice GIN marca diferencia.
const TOTAL_EVENTOS = 100_000;

// Términos que buscamos en ambos motores.
// Son selectivos para que PostgreSQL use el índice GIN de trigramas.
const TERMINOS_BUSQUEDA = [
  'Zona 1234',
  'Zona 2500',
  'Zona 4567',
  'Zona 6789',
  'Zona 8888',
  'Zona 9999',
  'Zona 111',
  'Zona 2222',
  'Zona 3333',
  'Zona 7777',
];

async function main(): Promise<void> {
  // Mensaje inicial.
  console.log('--- H5.4: Archivo plano vs PostgreSQL ---');

  // try/finally para garantizar la limpieza al final.
  try {
    // ------------------------------------------------------------
    // PASO 1: Insertar 100.000 eventos temporales en PostgreSQL
    // ------------------------------------------------------------
    console.log(`1) Insertando ${TOTAL_EVENTOS.toLocaleString('es-VE')} eventos temporales...`);

    // generate_series(1, $1) genera números del 1 al 100.000.
    // Por cada número g, insertamos un evento con título único:
    //   "Bench Flat Evento 1 Zona 1", "Bench Flat Evento 2 Zona 2", etc.
    // El prefijo "Bench Flat" permite borrarlos después sin tocar los reales.
    // IMPORTANTE: los comentarios van AFUERA del SQL (en TypeScript),
    // porque PostgreSQL no entiende // dentro de la consulta.
    await pool.query(
      `INSERT INTO events (title, description, event_date, location, capacity, status)
       SELECT
         'Bench Flat Evento ' || g || ' Zona ' || g,
         'Evento temporal para benchmark H5.4',
         now(),
         'Ubicacion ' || (g % 50),
         100 + (g % 500),
         'published'
       FROM generate_series(1, $1) AS g`,
      [TOTAL_EVENTOS],
    );

    // ANALYZE actualiza estadísticas para que el planificador use el índice GIN.
    await pool.query('ANALYZE events');

    // ------------------------------------------------------------
    // PASO 2: Exportar los eventos temporales a un archivo JSON
    // ------------------------------------------------------------
    console.log('2) Exportando eventos a tmp/events-flat.json...');

    // Traemos los eventos temporales desde PostgreSQL.
    const { rows } = await pool.query<{
      id: number;
      title: string;
      location: string;
      capacity: number;
      status: string;
    }>(
      `SELECT id, title, location, capacity, status
       FROM events
       WHERE title LIKE 'Bench Flat %'
       ORDER BY id`,
    );

    // Creamos la carpeta tmp si no existe.
    fs.mkdirSync(path.dirname(tmpJsonPath), { recursive: true });
    // Convertimos las filas a texto JSON y las escribimos en el archivo plano.
    fs.writeFileSync(tmpJsonPath, JSON.stringify(rows), 'utf-8');

    // ------------------------------------------------------------
    // PASO 3: Warm-up (calentar motores sin cronómetro)
    // ------------------------------------------------------------
    console.log('3) Calentando motores (warm-up, sin medir)...');

    // Una consulta de prueba a PostgreSQL para abrir la conexión del pool
    // y calentar la caché de la base.
    await pool.query(
      `SELECT id FROM events WHERE title ILIKE $1`,
      [`%${TERMINOS_BUSQUEDA[0]}%`],
    );

    // Una lectura de prueba del JSON para que el sistema operativo
    // lo tenga en caché antes de la medición.
    fs.readFileSync(tmpJsonPath, 'utf-8');

    // ------------------------------------------------------------
    // PASO 4: Medir la misma búsqueda en ambos motores
    // ------------------------------------------------------------
    console.log('4) Midiendo búsquedas en ambos motores...');

    // Arrays donde guardamos los tiempos de cada búsqueda (milisegundos).
    const tiemposPgMs: number[] = [];
    const tiemposJsonMs: number[] = [];

    // Recorremos cada término de búsqueda.
    for (const termino of TERMINOS_BUSQUEDA) {
      // --- 4a. Búsqueda en PostgreSQL (aprovecha índice GIN) ---
      const inicioPg = performance.now(); // Arranca el cronómetro.
      // ILIKE busca sin distinguir mayúsculas/minúsculas.
      // Los % al inicio y fin buscan el término en cualquier parte del título.
      await pool.query(
        `SELECT id, title FROM events WHERE title ILIKE $1`,
        [`%${termino}%`],
      );
      const finPg = performance.now(); // Frena el cronómetro.
      tiemposPgMs.push(finPg - inicioPg); // Guarda cuánto tardó.

      // --- 4b. Búsqueda en archivo plano JSON ---
      const inicioJson = performance.now(); // Arranca el cronómetro.

      // Leemos TODO el archivo JSON desde el disco.
      const contenido = fs.readFileSync(tmpJsonPath, 'utf-8');
      // Convertimos el texto JSON a un array de objetos.
      const datos = JSON.parse(contenido) as Array<{ title: string }>;

      // Recorremos los 100.000 registros uno por uno (búsqueda lineal).
      const encontrados = datos.filter((e) =>
        e.title.toLowerCase().includes(termino.toLowerCase()),
      );

      const finJson = performance.now(); // Frena el cronómetro.
      tiemposJsonMs.push(finJson - inicioJson); // Guarda cuánto tardó.

      // Evita advertencia de TypeScript por variable no usada.
      void encontrados;
    }

    // ------------------------------------------------------------
    // PASO 5: EXPLAIN ANALYZE (evidencia del uso del índice)
    // ------------------------------------------------------------
    console.log('5) Plan de ejecución para "Zona 1234" (EXPLAIN ANALYZE)...');

    // EXPLAIN (ANALYZE, BUFFERS) ejecuta la consulta y muestra:
    //   - El plan elegido por PostgreSQL (¿usa el índice o hace Seq Scan?).
    //   - Tiempo real y buffers leídos.
    // La columna de salida se llama "QUERY PLAN" y es un array de líneas.
    const explainRes = await pool.query<{ 'QUERY PLAN': string }>(
      `EXPLAIN (ANALYZE, BUFFERS)
       SELECT id, title FROM events WHERE title ILIKE $1`,
      [`%${TERMINOS_BUSQUEDA[0]}%`],
    );
    // Unimos las líneas del plan en un solo texto.
    const planTexto = explainRes.rows.map((r) => r['QUERY PLAN']).join('\n');
    // Lo mostramos en consola.
    console.log(planTexto);

    // ------------------------------------------------------------
    // PASO 6: Totales, promedios y tabla Markdown
    // ------------------------------------------------------------
    // Función para sumar todos los números de un array.
    const sumar = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
    // Función para calcular el promedio de un array.
    const promedio = (arr: number[]) => sumar(arr) / arr.length;

    // Totales y promedios de cada motor.
    const totalPg = sumar(tiemposPgMs);
    const totalJson = sumar(tiemposJsonMs);
    const promPg = promedio(tiemposPgMs);
    const promJson = promedio(tiemposJsonMs);

    // factor = cuántas veces más rápido es PostgreSQL respecto al JSON.
    //   factor > 1  → PostgreSQL gana.
    //   factor < 1  → el archivo JSON gana (inesperado).
    const factor = promJson / promPg;

    // Conclusión dinámica: se adapta al resultado real.
    const conclusion =
      factor >= 1
        ? `PostgreSQL con índice GIN fue aproximadamente **${factor.toFixed(1)} veces más rápido** que leer y filtrar el archivo plano JSON.`
        : `El archivo plano JSON fue aproximadamente **${(1 / factor).toFixed(1)} veces más rápido** que PostgreSQL con índice GIN en esta prueba.`;

    // Armamos el documento Markdown línea por línea.
    const tabla = [
      '# H5.4 — Archivo plano (JSON) vs PostgreSQL con índice GIN',
      '',
      `- Total de registros comparados: **${TOTAL_EVENTOS.toLocaleString('es-VE')}**`,
      `- Cantidad de búsquedas por motor: **${TERMINOS_BUSQUEDA.length}**`,
      `- Índice usado en PostgreSQL: **\`idx_events_title_trgm\` (GIN + pg_trgm)**`,
      `- Se hizo warm-up antes de medir (conexión y caché calientes).`,
      '',
      '## Tabla comparativa de tiempos',
      '',
      '| Motor de búsqueda | Tiempo total (ms) | Promedio por búsqueda (ms) |',
      '|---|---:|---:|',
      `| Archivo plano JSON (lectura + búsqueda lineal) | ${totalJson.toFixed(2)} | ${promJson.toFixed(2)} |`,
      `| PostgreSQL con índice GIN | ${totalPg.toFixed(2)} | ${promPg.toFixed(2)} |`,
      '',
      '## Conclusión',
      '',
      conclusion,
      'Mientras el archivo plano obliga a leer todo el archivo y recorrer los registros (O(n)),',
      'el índice GIN de trigramas permite a PostgreSQL localizar solo las filas coincidentes.',
      '',
      '## Evidencia del uso del índice (EXPLAIN ANALYZE)',
      '',
      '```text',
      planTexto,
      '```',
      '',
    ].join('\n');

    // Creamos la carpeta docs si no existe y guardamos el documento.
    fs.mkdirSync(path.dirname(docsMdPath), { recursive: true });
    fs.writeFileSync(docsMdPath, tabla, 'utf-8');

    // Mostramos la tabla en consola.
    console.log('\n' + tabla);
    // Avisamos dónde quedó guardado.
    console.log(`Documento guardado en: ${docsMdPath}`);
  } finally {
    // ------------------------------------------------------------
    // PASO 7: Limpieza (se ejecuta siempre, falle o no)
    // ------------------------------------------------------------
    console.log('6) Limpiando eventos temporales de PostgreSQL...');
    // Borramos solo los eventos temporales (prefijo "Bench Flat").
    await pool.query(`DELETE FROM events WHERE title LIKE 'Bench Flat %'`);
    // Cerramos el pool de conexiones.
    await pool.end();
  }
}

// Ejecutamos la función principal.
// Si algo falla, mostramos el error y salimos con código 1.
main().catch((err) => {
  console.error('Error en el benchmark H5.4:', err);
  process.exit(1);
});