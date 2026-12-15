// ========================================
// event.model.ts — Schemas Zod y tipos del módulo de eventos
// ========================================
// Aquí se definen los schemas de validación (Zod) para:
//   - Un evento (eventSchema / eventInputSchema)
//   - Una categoría (categorySchema)
//   - La relación evento-categoría (eventCategorySchema)
//   - [H10.6] Un evento CON sus categorías para la transacción (eventWithCategoriesInputSchema)
//
// Zod valida los datos que llegan en el body de las requests.
// Si algo no cumple el schema, Zod tira un error → la ruta responde 400.

// z: librería de validación de datos.
import { z } from "zod";

// idSchema: valida que un id sea un número entero positivo (1, 2, 3...).
const idSchema = z.number().int().positive();

// eventSchema: forma completa de un evento (incluye el id, tal como viene de la DB).
export const eventSchema = z.object({
  id: idSchema,                                   // id entero positivo
  title: z.string().min(1).max(120),              // título: 1 a 120 caracteres
  description: z.string().nullable(),             // descripción: texto o null
  event_date: z.coerce.date(),                    // fecha: se convierte a Date si viene como texto
  location: z.string().min(1).max(255),           // ubicación: 1 a 255 caracteres
  capacity: z.number().int().positive(),          // capacidad: entero positivo
  status: z.string().min(1).max(50),              // estado: 1 a 50 caracteres
});

// Event: tipo inferido del schema (lo usa el repositorio para tipar).
export type Event = z.infer<typeof eventSchema>;

// eventInputSchema: igual al eventSchema pero SIN el id.
// Se usa para validar el body de POST/PUT (el id lo genera la DB o viene en la URL).
export const eventInputSchema = eventSchema.omit({
  id: true,
});

// EventInput: tipo inferido (lo usan el repositorio y el router).
export type EventInput = z.infer<typeof eventInputSchema>;

// categorySchema: forma de una categoría (id + name).
export const categorySchema = z.object({
  id: idSchema,                                   // id entero positivo
  name: z.string().min(1),                        // nombre: al menos 1 carácter
});

// Category: tipo inferido del schema de categoría.
export type Category = z.infer<typeof categorySchema>;

// eventCategorySchema: forma de la relación evento ↔ categoría.
export const eventCategorySchema = z.object({
  event_id: idSchema,                             // id del evento
  category_id: idSchema,                          // id de la categoría
});

// EventCategory: tipo inferido de la relación.
export type EventCategory = z.infer<typeof eventCategorySchema>;

// ========================================
// [H10.6] Schema nuevo: evento CON sus categorías
// ========================================
// Se usa para validar el body del endpoint POST /api/events/with-categories.
// Es el eventInputSchema (todos los campos de un evento normal) +
// un campo nuevo "category_ids": un array de ids de categorías.
//
// ¿Por qué .min(1)?
// Porque queremos que el endpoint tenga sentido: si el array viniera vacío,
// sería igual al POST /api/events normal. Exigimos al menos 1 categoría para
// que el endpoint haga lo que dice ("evento con categorías").
//
// ¿Por qué .extend(...)?
// Porque reutilizamos TODOS los campos del eventInputSchema sin repetirlos
// (title, description, event_date, location, capacity, status) y solo
// agregamos el campo nuevo. Así si mañana cambia un campo del evento,
// el schema nuevo lo hereda automáticamente.
export const eventWithCategoriesInputSchema = eventInputSchema.extend({
  category_ids: z.array(idSchema).min(1),         // array de ids (mínimo 1)
});

// EventWithCategoriesInput: tipo inferido del schema nuevo.
// Ejemplo: { title: "...", event_date: "...", ..., category_ids: [1, 2] }
export type EventWithCategoriesInput = z.infer<typeof eventWithCategoriesInputSchema>;