import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const publicRoutes = ["", "/directory", "/forum", "/world-of-coffee", "/auth/setup"];
  const entries: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: new URL(route, siteUrl).toString(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7
  }));

  if (!isSupabaseConfigured()) return entries;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [shops, threads] = await Promise.all([
    supabase.from("coffee_shops").select("slug,updated_at"),
    supabase.from("forum_threads").select("id,updated_at")
  ]);

  if (shops.error || threads.error) return entries;
  return [
    ...entries,
    ...(shops.data ?? []).map((shop) => ({
      url: new URL(`/shops/${shop.slug}`, siteUrl).toString(),
      lastModified: shop.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.6
    })),
    ...(threads.data ?? []).map((thread) => ({
      url: new URL(`/forum/${thread.id}`, siteUrl).toString(),
      lastModified: thread.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.5
    }))
  ];
}
