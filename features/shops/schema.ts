import { z } from "zod";

const booleanParam = z.preprocess((value) => {
  if (value === "true" || value === true) {
    return true;
  }

  if (value === "false" || value === false) {
    return false;
  }

  return value;
}, z.boolean());

export const shopSearchSchema = z.object({
  query: z.string().trim().max(120).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(1).max(100).default(10),
  wifi: booleanParam.optional(),
  quiet: booleanParam.optional(),
  openNow: booleanParam.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20)
});

export type ShopSearchInput = z.infer<typeof shopSearchSchema>;

export const shopReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(8, "Add at least 8 characters.").max(5000),
  visit_type: z.enum(["solo", "work", "friends", "date", "takeaway"])
});
