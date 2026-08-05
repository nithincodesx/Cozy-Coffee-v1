import type { SupabaseClient } from "@supabase/supabase-js";
import type { ShopSearchInput } from "./schema";

export type ShopSearchResult = {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  distance_km: number | null;
  wifi_score: number | null;
  noise_level: string | null;
  latitude: number;
  longitude: number;
  price_level: number | null;
  image_url: string;
  average_rating: number;
};

export async function searchCoffeeShops(client: SupabaseClient, input: ShopSearchInput): Promise<ShopSearchResult[]> {
  const { data, error } = await client.rpc("search_coffee_shops", {
    search_query: input.query ?? null,
    lat: input.latitude ?? null,
    lng: input.longitude ?? null,
    radius_km: input.radiusKm,
    needs_wifi: input.wifi ?? null,
    needs_quiet: input.quiet ?? null,
    result_limit: input.limit
  });

  if (error) {
    throw error;
  }

  return data ?? [];
}
