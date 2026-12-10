import { describe, expect, it } from "vitest";
import { shopReviewSchema } from "../../features/shops/schema";

describe("shop review validation", () => {
  it("accepts a complete review within the database limits", () => {
    expect(shopReviewSchema.safeParse({ rating: "5", body: "Lovely espresso and a quiet table.", visit_type: "work" }).success).toBe(true);
  });

  it("rejects an invalid rating, visit type, or too-short review", () => {
    expect(shopReviewSchema.safeParse({ rating: 6, body: "Great coffee.", visit_type: "solo" }).success).toBe(false);
    expect(shopReviewSchema.safeParse({ rating: 5, body: "Great.", visit_type: "solo" }).success).toBe(false);
    expect(shopReviewSchema.safeParse({ rating: 5, body: "Great coffee!", visit_type: "delivery" }).success).toBe(false);
  });
});
