-- ========================================
-- 003_trgm_index.sql — H10.5
-- ========================================
-- Migración que crea el índice para nuestra búsqueda principal
-- (búsqueda de texto "contiene" en events.title, con ILIKE '%...%').
--
-- Estrategia:
--   1. Habilitar la extensión pg_trgm (trigramas): divide cada texto en
--      pedazos de 3 caracteres, lo que permite indexar búsquedas "contiene".
--   2. Crear un índice GIN sobre events.title usando esos trigramas.
--
-- Por qué GIN y no B-tree: un B-tree normal NO puede acelerar
-- ILIKE '%texto%' (buscar en cualquier parte del string). GIN + trigramas sí.

-- Habilitar la extensión pg_trgm en esta base.
-- IF NOT EXISTS: si ya estaba habilitada, no rompe la migración.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Crear el índice GIN con trigramas sobre events.title.
-- IF NOT EXISTS: si ya existía, no rompe la migración (útil al re-aplicar).
-- 'gin_trgm_ops' es la clase de operadores que usa trigramas.
CREATE INDEX IF NOT EXISTS idx_events_title_trgm
  ON events USING GIN (title gin_trgm_ops);