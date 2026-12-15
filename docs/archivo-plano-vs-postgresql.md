# H5.4 — Archivo plano (JSON) vs PostgreSQL con índice GIN

- Total de registros comparados: **100.000**
- Cantidad de búsquedas por motor: **10**
- Índice usado en PostgreSQL: **`idx_events_title_trgm` (GIN + pg_trgm)**
- Se hizo warm-up antes de medir (conexión y caché calientes).

## Tabla comparativa de tiempos

| Motor de búsqueda | Tiempo total (ms) | Promedio por búsqueda (ms) |
|---|---:|---:|
| Archivo plano JSON (lectura + búsqueda lineal) | 902.29 | 90.23 |
| PostgreSQL con índice GIN | 144.71 | 14.47 |

## Conclusión

PostgreSQL con índice GIN fue aproximadamente **6.2 veces más rápido** que leer y filtrar el archivo plano JSON.
Mientras el archivo plano obliga a leer todo el archivo y recorrer los registros (O(n)),
el índice GIN de trigramas permite a PostgreSQL localizar solo las filas coincidentes.

## Evidencia del uso del índice (EXPLAIN ANALYZE)

```text
Bitmap Heap Scan on events  (cost=2002.99..2040.89 rows=10 width=38) (actual time=7.532..7.545 rows=11 loops=1)
  Recheck Cond: ((title)::text ~~* '%Zona 1234%'::text)
  Heap Blocks: exact=2
  Buffers: shared hit=561
  ->  Bitmap Index Scan on idx_events_title_trgm  (cost=0.00..2002.99 rows=10 width=0) (actual time=7.507..7.507 rows=11 loops=1)
        Index Cond: ((title)::text ~~* '%Zona 1234%'::text)
        Buffers: shared hit=559
Planning:
  Buffers: shared hit=1
Planning Time: 0.180 ms
Execution Time: 7.753 ms
```
