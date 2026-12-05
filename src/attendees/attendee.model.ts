import { z } from "zod";

export const attendeeSchema = z.object({
  id: z.number().int().positive(),
  full_name: z.string().min(1),
  email: z.email(),
});

export type Attendee = z.infer<typeof attendeeSchema>;
