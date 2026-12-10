import { z } from "zod";

const richTextDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(z.unknown()).max(100).default([])
}).refine((document) => document.content.length > 0, "Content is required");

export const createThreadSchema = z.object({
  title: z.string().trim().min(8).max(140),
  categoryId: z.string().uuid(),
  body: richTextDocSchema
});

export const createReplySchema = z.object({
  threadId: z.string().uuid(),
  parentReplyId: z.string().uuid().nullable().optional(),
  body: richTextDocSchema
});

export const createEventSchema = z.object({
  title: z.string().trim().min(4).max(140),
  description: z.string().trim().max(3000).default(""),
  eventType: z.enum(["cupping", "ama", "brew-along", "workshop"]),
  startsAt: z.string().datetime(),
  location: z.string().trim().max(240).default(""),
  isOnline: z.boolean().default(true)
});

export const createReportSchema = z.object({
  targetType: z.enum(["thread", "reply", "shop", "profile"]),
  targetId: z.string().uuid(),
  reason: z.enum(["spam", "harassment", "misinformation", "other"]),
  details: z.string().trim().max(3000).default("")
});

export const updateReportSchema = z.object({
  status: z.enum(["reviewing", "resolved", "dismissed"])
});

export type CreateThreadInput = z.infer<typeof createThreadSchema>;
export type CreateReplyInput = z.infer<typeof createReplySchema>;
