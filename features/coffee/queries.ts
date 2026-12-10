import type { SupabaseClient } from "@supabase/supabase-js";
import type { CoffeeEntry } from "./types";

const localCoffeeImages: Record<string, string> = {
  typica: "/coffee/typica.png",
  liberica: "/coffee/liberica.png",
  catuai: "/coffee/catuai.png",
  "flat-white": "/coffee/flat-white.png",
  macchiato: "/coffee/macchiato.png",
  "turkish-coffee": "/coffee/turkish-coffee.png",
  affogato: "/coffee/affogato.png",
  "midnight-terroir": "/coffee/midnight-terroir.png"
};

export async function getCoffeeTypes(client: SupabaseClient): Promise<CoffeeEntry[]> {
  const { data, error } = await client
    .from("coffee_types")
    .select("id,slug,name,category,image_url,description,brewing_method,origin,flavor_notes,caffeine_level,acidity,preparation,origin_short,created_at")
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    ...row,
    image_url: localCoffeeImages[row.slug] ?? row.image_url ?? "",
    origin: row.origin ?? "",
    preparation: row.preparation ?? "",
    origin_short: row.origin_short ?? ""
  })) as CoffeeEntry[];
}
