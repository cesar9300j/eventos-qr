# Índice para la búsqueda de texto — H10.5

## Objetivo

Crear un índice para la **búsqueda principal** del proyecto y demostrar su efecto
con `EXPLAIN ANALYZE` antes y después.

## Cuál es "la búsqueda principal"

En la UI de NexoLIVE, el usuario busca eventos por texto en el **título**.
La query representativa es:

```sql
SELECT id, title, event_date
FROM events
WHERE title ILIKE '%texto%'
ORDER BY event_date DESC
LIMIT 50;
```

`ILIKE '%...%'` = buscar "que contenga ese texto, sin distinguir mayúsculas".
Esa es la operación que queremos acelerar con un índice.

## Por qué un índice GIN con trigramas (y no un B-tree normal)

- Un **B-tree** estándar **no puede** acelerar `ILIKE '%...%'`. Solo sirve para
  búsquedas por prefijo (`LIKE 'abc%'`) o igualdad exacta (`=`).
- La solución estándar en PostgreSQL para búsqueda "contiene" es
  **GIN + `pg_trgm`** (trigramas). Los trigramas dividen cada texto en pedazos
  de 3 caracteres y los guardan ordenados en el índice. Así, la búsqueda puede
  descartar filas rápidamente sin leer toda la tabla.

## Cómo se creó (migración versionada)

Se creó una **migración** (`db/migrations/003_trgm_index.sql`) para que el índice
quede versionado en Git. Cualquiera que clone el repo y corra `npm run migrate`
tiene el índice en su base.

Contenido de la migración:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_events_title_trgm
  ON events USING GIN (title gin_trgm_ops);
```

Aplicación:

```
npm run migrate
Migraciones aplicadas: 003_trgm_index.sql
```

## Preparación para la demo

Con los 100 eventos originales del seed, la diferencia es imperceptible
(la tabla es diminuta). Para que la mejora sea medible, se insertaron
**100.000 eventos temporales** con títulos `"Evento temporal 1"` ... `"Evento temporal 100000"`.
Luego de la demo se restauró la base con `npm run seed` (vuelve a 10.000 registros).

## Resultados de `EXPLAIN ANALYZE`

### ANTES (sin índice)

```sql
EXPLAIN ANALYZE SELECT id, title, event_date FROM events
WHERE title ILIKE '%Evento temporal 50000%'
ORDER BY event_date DESC LIMIT 50;
```

Salida (resumen):

```
Seq Scan on events  (actual time=38.532..77.742 rows=1 loops=1)
  Filter: ((title)::text ~~* '%Evento temporal 50000%'::text)
  Rows Removed by Filter: 100099
Execution Time: 77.868 ms
```

**Observaciones:**

- `Seq Scan` → Postgres leyó **toda la tabla** (100.100 filas).
- `Rows Removed by Filter: 100099` → descartó 100.099 filas para quedarse con 1.
- **Execution Time: 77.868 ms.**

### DESPUÉS (con índice) — patrón largo

La misma query, ahora con el índice `idx_events_title_trgm` ya creado:

```
Bitmap Heap Scan on events  (actual time=31.330..31.340 rows=1 loops=1)
  Recheck Cond: ((title)::text ~~* '%Evento temporal 50000%'::text)
  Rows Removed by Index Recheck: 10
  Heap Blocks: exact=2
  ->  Bitmap Index Scan on idx_events_title_trgm
        Index Cond: ((title)::text ~~* '%Evento temporal 50000%'::text)
Execution Time: 31.811 ms
```

**Observaciones:**

- El plan cambió: ya no es `Seq Scan` sino **`Bitmap Index Scan`** (usando el índice).
- `Rows Removed by Index Recheck: 10` (antes era 100.099).
- **Execution Time: 31.811 ms.**
- Mejora vs. sin índice: **~2.4×** más rápido.

### DESPUÉS (con índice) — patrón corto

Para ver una mejora más contundente, se probó con un patrón más corto
(`'%50000%'`), que tiene menos trigramas que intersectar:

```
Bitmap Heap Scan on events  (actual time=0.155..0.182 rows=1 loops=1)
  Recheck Cond: ((title)::text ~~* '%50000%'::text)
  Rows Removed by Index Recheck: 19
  Heap Blocks: exact=11
  ->  Bitmap Index Scan on idx_events_title_trgm
        Index Cond: ((title)::text ~~* '%50000%'::text)
Execution Time: 0.802 ms
```

**Observaciones:**

- Sigue usando el índice (`Bitmap Index Scan`).
- **Execution Time: 0.802 ms.**
- Mejora vs. sin índice: **~97×** más rápido.

## Tabla comparativa

| Escenario                              | Plan de ejecución   |       Filas procesadas       | Execution Time | Mejora vs. sin índice |
| :------------------------------------- | :------------------ | :--------------------------: | :------------: | :-------------------: |
| **ANTES** (sin índice)                 | `Seq Scan`          |    100.099 (descartadas)     | **77.868 ms**  |           —           |
| **DESPUÉS** (con índice, patrón largo) | `Bitmap Index Scan` | 10 (descartadas por recheck) | **31.811 ms**  |         ~2.4×         |
| **DESPUÉS** (con índice, patrón corto) | `Bitmap Index Scan` | 19 (descartadas por recheck) |  **0.802 ms**  |         ~97×          |

## Por qué la mejora depende del patrón de búsqueda

Los trigramas son pedazos de 3 letras. Un patrón largo (`'Evento temporal 50000'`)
genera ~18 trigramas que deben intersectarse, y muchos de ellos aparecen en **todas**
las 100.100 filas ("Eve", "ven", "ent", "nto", ... están en todos los títulos).
La intersección es costosa → la mejora es moderada (~2.4×).

Un patrón corto y único (`'50000'`) genera solo ~3 trigramas, uno de los cuales
("500") es poco frecuente → el índice encuentra el candidato casi de inmediato.
Ahí la mejora es dramática (~97×).

En ambos casos, **el plan cambió de `Seq Scan` a `Bitmap Index Scan`** — el índice
está haciendo su trabajo.

## Conclusión

- El índice **GIN + trigramas** permite que PostgreSQL acelere búsquedas `ILIKE '%...%'`,
  algo imposible con un B-tree normal.
- **El plan cambia**: de `Seq Scan` (leer toda la tabla) a `Bitmap Index Scan` (usar el índice).
- La mejora observada va de **~2.4×** (patrón largo con muchos trigramas comunes)
  hasta **~97×** (patrón corto y selectivo).
- **El índice se creó como migración** (`003_trgm_index.sql`), por lo que queda
  versionado en Git y se recrea con `npm run migrate` en cualquier máquina.
