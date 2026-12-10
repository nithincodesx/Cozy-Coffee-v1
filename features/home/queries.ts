import type { SupabaseClient } from "@supabase/supabase-js";

export async function getHomeHighlights(client: SupabaseClient) {
  const [shopCount, shops, threads] = await Promise.all([
    client.from("coffee_shops").select("id", { count: "exact", head: true }),
    client.from("coffee_shops").select("id,slug,name,city,country").order("created_at", { ascending: false }).limit(3),
    client.from("forum_threads").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(3)
  ]);

  const error = shopCount.error ?? shops.error ?? threads.error;
  if (error) throw error;

  return {
    shopCount: shopCount.count ?? 0,
    shops: shops.data ?? [],
    threads: threads.data ?? []
  };
}
