import { z } from "zod";

const idSchema = z.number().int().positive();

export const eventSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(120),
  description: z.string().nullable(),
  event_date: z.coerce.date(),
  location: z.string().min(1).max(255),
  capacity: z.number().int().positive(),
  status: z.string().min(1).max(50),
});

export type Event = z.infer<typeof eventSchema>;

export const eventInputSchema = eventSchema.omit({
  id: true,
});

export type EventInput = z.infer<typeof eventInputSchema>;

export const categorySchema = z.object({
  id: idSchema,
  name: z.string().min(1),
});

export type Category = z.infer<typeof categorySchema>;

export const eventCategorySchema = z.object({
  event_id: idSchema,
  category_id: idSchema,
});

export type EventCategory = z.infer<typeof eventCategorySchema>;
