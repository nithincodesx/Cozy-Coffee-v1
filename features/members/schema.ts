import { z } from "zod";

export const profileSchema = z.object({
  username: z.string().trim().min(3).max(30).regex(/^[a-z0-9_]+$/),
  displayName: z.string().trim().min(2).max(80),
  homeCity: z.string().trim().max(120).optional(),
  locale: z.string().trim().min(2).max(12).default("en")
});

export type ProfileInput = z.infer<typeof profileSchema>;
