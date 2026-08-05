"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { z } from "zod";

const addShopSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  latitude: z.coerce
    .number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  longitude: z.coerce
    .number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),
  image_url: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  address: z.string().trim().min(4, "Address is required").max(255),
  rating: z.coerce
    .number()
    .min(0, "Rating must be between 0 and 5")
    .max(5, "Rating must be between 0 and 5")
    .optional(),
  is_open: z.coerce.boolean().optional().default(true),
});

export type AddShopState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  shopSlug?: string;
};

function generateSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") +
    "-" +
    Math.random().toString(36).slice(2, 7)
  );
}

export async function addCoffeeShopAction(
  prevState: AddShopState,
  formData: FormData
): Promise<AddShopState> {
  const rawData = {
    name: formData.get("name"),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    image_url: formData.get("image_url"),
    address: formData.get("address"),
    rating: formData.get("rating"),
    is_open: formData.get("is_open") === "true",
  };

  const parsed = addShopSchema.safeParse(rawData);

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const [key, issues] of Object.entries(
      parsed.error.flatten().fieldErrors
    )) {
      fieldErrors[key] = issues ?? [];
    }
    return { error: "Please fix the errors below.", fieldErrors };
  }

  const { name, latitude, longitude, image_url, address, rating, is_open } =
    parsed.data;

  const slug = generateSlug(name);

  // Extract city from address (last segment before country heuristic — or use a simple fallback)
  const addressParts = address.split(",").map((p) => p.trim());
  const city =
    addressParts.length >= 2
      ? addressParts[addressParts.length - 2]
      : addressParts[0] || "Unknown";
  const country =
    addressParts.length >= 1
      ? addressParts[addressParts.length - 1]
      : "Unknown";

  const supabase = await createSupabaseServerClient();

  // Insert the coffee shop
  const { data: shop, error: shopError } = await supabase
    .from("coffee_shops")
    .insert({
      slug,
      name,
      address,
      city,
      country,
      location: `SRID=4326;POINT(${longitude} ${latitude})`,
      is_open,
      provisional_rating: rating ?? null,
      direct_image_url: image_url || null,
      verified_at: null, // Will be verified later by an admin
    })
    .select("id, slug")
    .single();

  if (shopError) {
    console.error("Failed to insert coffee shop:", shopError);
    return {
      error: `Could not save the coffee shop: ${shopError.message}`,
    };
  }

  const { id: shopId, slug: shopSlug } = shop as { id: string; slug: string };

  // If an image URL was provided, also insert into shop_photos for compatibility
  if (image_url && shopId) {
    await supabase.from("shop_photos").insert({
      shop_id: shopId,
      storage_path: image_url,
      alt_text: `Photo of ${name}`,
      width: 1200,
      height: 900,
    });
  }

  return { success: true, shopSlug };
}
