import { DirectoryMapShell } from "@/components/directory/directory-map-shell";
import { SiteHeader } from "@/components/layout/site-header";
import { ShopCard } from "@/components/directory/shop-card";
import { DirectoryControls } from "@/components/directory/directory-controls";
import { searchCoffeeShops, type ShopSearchResult } from "@/features/shops/queries";
import { shopSearchSchema } from "@/features/shops/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDistance } from "@/lib/geo/distance";
import { featuredShops } from "@/lib/mock-data";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function DirectoryPage(props: { searchParams: SearchParams }) {
  const resolvedParams = await props.searchParams;

  const queryInput = {
    query: typeof resolvedParams.query === "string" ? resolvedParams.query : undefined,
    latitude: typeof resolvedParams.latitude === "string" ? Number(resolvedParams.latitude) : undefined,
    longitude: typeof resolvedParams.longitude === "string" ? Number(resolvedParams.longitude) : undefined,
    radiusKm: typeof resolvedParams.radiusKm === "string" ? Number(resolvedParams.radiusKm) : 10,
    wifi: resolvedParams.wifi === "true" || resolvedParams.wifi === "1",
    quiet: resolvedParams.quiet === "true" || resolvedParams.quiet === "1",
    limit: typeof resolvedParams.limit === "string" ? Number(resolvedParams.limit) : 20,
  };

  const parsed = shopSearchSchema.safeParse(queryInput);
  const searchInput = parsed.success ? parsed.data : shopSearchSchema.parse({ radiusKm: 10, limit: 20 });

  const supabase = await createSupabaseServerClient();
  let dbShops: ShopSearchResult[] = [];

  try {
    dbShops = await searchCoffeeShops(supabase, searchInput);
  } catch (error) {
    console.error("Error fetching coffee shops from Supabase:", error);
  }

  const mappedDbShops = dbShops.map((shop) => {
    const tags: string[] = [];
    if (shop.wifi_score && Number(shop.wifi_score) >= 4) tags.push("Fast WiFi");
    if (shop.noise_level === "quiet") tags.push("Quiet space");
    else if (shop.noise_level === "moderate") tags.push("Cozy chatter");
    if (shop.price_level) tags.push("$".repeat(shop.price_level));
    if (tags.length === 0) tags.push("Specialty Coffee");

    return {
      slug: shop.slug,
      name: shop.name,
      city: shop.city,
      country: shop.country,
      imageUrl: shop.image_url,
      rating: shop.average_rating || 0.0,
      tags,
      distance:
        shop.distance_km !== null && shop.distance_km !== undefined
          ? formatDistance(shop.distance_km)
          : "",
      latitude: shop.latitude,
      longitude: shop.longitude,
      openingHours: "8:00 AM – 10:00 PM",
      closingDays: "Open All Days",
    };
  });

  const filteredFeaturedShops = featuredShops.filter((shop) => {
    if (searchInput.query) {
      const q = searchInput.query.toLowerCase();
      const matchName = shop.name.toLowerCase().includes(q);
      const matchCity = shop.city.toLowerCase().includes(q);
      const matchAddr = shop.address.toLowerCase().includes(q);
      const matchTags = shop.tags.some((t) => t.toLowerCase().includes(q));
      const matchSpec = shop.specialties?.some((s) => s.toLowerCase().includes(q));
      if (!matchName && !matchCity && !matchAddr && !matchTags && !matchSpec) return false;
    }
    if (searchInput.wifi) {
      if (!shop.wifiScore || shop.wifiScore < 4) return false;
    }
    if (searchInput.quiet) {
      if (shop.noiseLevel !== "quiet") return false;
    }
    return true;
  });

  // Merge so that local rich Ernakulam and Thrissur featured shops take precedence or are added
  const shops = [
    ...filteredFeaturedShops,
    ...mappedDbShops.filter((s) => !filteredFeaturedShops.some((f) => f.slug === s.slug)),
  ];

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />

      {/* ── Hero section with cozy coffee background ── */}
      <section className="relative isolate overflow-hidden border-b border-cream">
        {/* Background image */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?q=80&w=2400&auto=format&fit=crop"
            alt="Cozy coffee shop interior with warm lighting"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Warm dark gradient overlay — heavier on the left so text is legible */}
          <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/70 to-espresso/30" />
          {/* Extra bottom fade so section edges feel soft */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-milk/60 to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-12 pt-32 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">

            {/* Left — headline + controls */}
            <div className="flex flex-col gap-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#d8a15d]">
                  Real Directory
                </p>
                <h1 className="mt-3 font-display text-5xl leading-tight tracking-tight text-cream">
                  Find the coffee shop<br className="hidden sm:block" /> that fits the moment.
                </h1>
                <p className="mt-4 max-w-md text-base leading-7 text-[#d9c4b0]">
                  Search by location, brew style, wifi strength, noise level, and
                  neighbourhood-verified details.
                </p>
              </div>

              {/* Glassmorphism controls card */}
              <div className="rounded-xl border border-white/10 bg-white/8 p-4 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.24)]">
                <DirectoryControls />
              </div>

              {/* Add a shop CTA */}
              <div className="flex items-center gap-3">
                <Link
                  href="/directory/add"
                  className="inline-flex items-center gap-2 rounded-full border border-crema/60 bg-crema/20 px-4 py-2 text-sm font-semibold text-crema backdrop-blur-sm transition-colors hover:bg-crema/30"
                >
                  <Plus className="h-4 w-4" />
                  Add a shop
                </Link>
                <p className="text-xs text-cream/50">Know a great spot? List it here.</p>
              </div>
            </div>

            {/* Right — map card */}
            <div className="min-h-[400px] overflow-hidden rounded-xl border border-white/12 bg-white/6 p-3 shadow-[0_8px_40px_rgba(0,0,0,0.32)] backdrop-blur-sm">
              <DirectoryMapShell shops={shops} />
              <p className="mt-2 px-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#c9b49a]">
                Showing {shops.length} verified coffee shops
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Results section ── */}
      <section className="mx-auto max-w-7xl px-6 py-14 sm:px-8 lg:px-10">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">
              Discovery results
            </p>
            <h2 className="mt-1 font-display text-3xl text-espresso">
              {shops.length > 0
                ? `${shops.length} shop${shops.length === 1 ? "" : "s"} found nearby`
                : "No shops found yet"}
            </h2>
          </div>
          <Link
            href="/directory/add"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-crema bg-crema px-4 py-2 text-sm font-semibold text-espresso shadow-sm transition-colors hover:bg-roast hover:text-cream hover:border-roast"
          >
            <Plus className="h-4 w-4" />
            Add a shop
          </Link>
        </div>

        {shops.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {shops.map((shop) => (
              <ShopCard key={shop.slug} shop={shop} />
            ))}
          </div>
        ) : (
          <div className="grid place-items-center h-52 rounded-xl border border-dashed border-crema/60 bg-cream text-center">
            <div>
              <p className="text-4xl mb-3">☕</p>
              <p className="text-lg font-semibold text-espresso">No shops found nearby</p>
              <p className="text-sm text-muted mt-1">
                Try broadening your search radius or clearing filters.
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
