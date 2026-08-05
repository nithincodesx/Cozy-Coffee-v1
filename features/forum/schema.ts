import { z } from "zod";

const richTextDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(z.unknown()).default([])
});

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

export type CreateThreadInput = z.infer<typeof createThreadSchema>;
export type CreateReplyInput = z.infer<typeof createReplySchema>;
