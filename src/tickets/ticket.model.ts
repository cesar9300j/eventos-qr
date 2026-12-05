import { z } from "zod";

export const ticketSchema = z.object({
  id: z.number().int().positive(),
  event_id: z.number().int().positive(),
  attendee_id: z.number().int().positive(),
  qr_code: z.string().min(1),
  status: z.string().min(1),
  issued_at: z.coerce.date(),
});

export type Ticket = z.infer<typeof ticketSchema>;