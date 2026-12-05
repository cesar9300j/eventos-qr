import { z } from "zod";

export const validationSchema = z.object({
  id: z.number().int().positive(),
  ticket_id: z.number().int().positive(),
  validated_at: z.coerce.date(),
  result: z.string().min(1),
});

export type Validation = z.infer<typeof validationSchema>;