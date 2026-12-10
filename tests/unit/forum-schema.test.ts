import { describe, expect, it } from "vitest";
import { createEventSchema, createReplySchema, createReportSchema, createThreadSchema, updateReportSchema } from "../../features/forum/schema";

const doc = { type: "doc" as const, content: [{ type: "paragraph", content: [{ type: "text", text: "Coffee" }] }] };

describe("forum write schemas", () => {
  it("accepts a bounded rich-text thread", () => {
    expect(createThreadSchema.safeParse({
      title: "How do you dial in a new roast?",
      categoryId: "8a4bf48b-b0cf-4a49-a8dc-8a6ef81c4572",
      body: doc
    }).success).toBe(true);
  });

  it("rejects oversized document node lists", () => {
    expect(createThreadSchema.safeParse({
      title: "How do you dial in a new roast?",
      categoryId: "8a4bf48b-b0cf-4a49-a8dc-8a6ef81c4572",
      body: { type: "doc", content: Array.from({ length: 101 }, () => ({})) }
    }).success).toBe(false);
  });

  it("requires replies to include a thread and content", () => {
    expect(createReplySchema.safeParse({ threadId: "8a4bf48b-b0cf-4a49-a8dc-8a6ef81c4572", body: doc }).success).toBe(true);
    expect(createReplySchema.safeParse({ body: doc }).success).toBe(false);
  });

  it("accepts an event with a timezone-aware start time", () => {
    expect(createEventSchema.safeParse({
      title: "Saturday coffee cupping",
      eventType: "cupping",
      startsAt: "2026-12-20T09:30:00.000Z",
      isOnline: true
    }).success).toBe(true);
  });

  it("validates report targets and moderator outcomes", () => {
    expect(createReportSchema.safeParse({
      targetType: "thread",
      targetId: "8a4bf48b-b0cf-4a49-a8dc-8a6ef81c4572",
      reason: "spam"
    }).success).toBe(true);
    expect(updateReportSchema.safeParse({ status: "resolved" }).success).toBe(true);
    expect(updateReportSchema.safeParse({ status: "deleted" }).success).toBe(false);
  });
});
