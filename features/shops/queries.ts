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

export type CoffeeShopDetails = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  address: string;
  city: string;
  region: string | null;
  country: string;
  price_level: number | null;
  wifi_score: number | null;
  power_outlets_score: number | null;
  noise_level: string | null;
  accessibility_notes: string | null;
  verified_at: string | null;
  is_open: boolean;
  provisional_rating: number | null;
  direct_image_url: string | null;
  shop_photos: Array<{ storage_path: string; alt_text: string; created_at: string }>;
  shop_reviews: Array<{ author_id: string; rating: number; body: string; created_at: string }>;
};

export async function getCoffeeShopBySlug(client: SupabaseClient, slug: string): Promise<CoffeeShopDetails | null> {
  const { data, error } = await client
    .from("coffee_shops")
    .select(
      "id,slug,name,description,address,city,region,country,price_level,wifi_score,power_outlets_score,noise_level,accessibility_notes,verified_at,is_open,provisional_rating,direct_image_url,shop_photos(storage_path,alt_text,created_at),shop_reviews(author_id,rating,body,created_at)"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return data as CoffeeShopDetails | null;
}
