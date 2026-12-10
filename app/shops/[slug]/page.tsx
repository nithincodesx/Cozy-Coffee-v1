import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Star, Wifi, Clock, Zap, Volume2, Coffee, ChevronLeft, Navigation, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SaveShopButton } from "@/components/directory/save-shop-button";
import { ShopReviewForm } from "@/components/directory/shop-review-form";
import { ReportButton } from "@/components/forum/report-button";
import { getCoffeeShopBySlug } from "@/features/shops/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isSupabaseConfigured()) {
    return <ShopLoadMessage title="Shop details are unavailable" description="Connect Supabase to load community shop listings." />;
  }

  const supabase = await createSupabaseServerClient();
  let row: Awaited<ReturnType<typeof getCoffeeShopBySlug>>;
  try {
    row = await getCoffeeShopBySlug(supabase, slug);
  } catch (error) {
    console.error("Error fetching coffee shop from Supabase:", error);
    return <ShopLoadMessage title="Shop details could not load" description="Please try again in a moment, or return to the directory." />;
  }

  if (!row) notFound();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: savedShop } = user
    ? await supabase.from("saved_shops").select("shop_id").eq("profile_id", user.id).eq("shop_id", row.id).maybeSingle()
    : { data: null };
  const existingReview = row.shop_reviews.find((review) => review.author_id === user?.id);

  const imageUrl = row.direct_image_url || row.shop_photos[0]?.storage_path ||
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=900&auto=format&fit=crop";
  const rating = row.shop_reviews.length > 0
    ? row.shop_reviews.reduce((sum, review) => sum + review.rating, 0) / row.shop_reviews.length
    : 0;
  const tags = [
    row.wifi_score !== null && row.wifi_score >= 4 ? "Fast WiFi" : null,
    row.noise_level === "quiet" ? "Quiet space" : row.noise_level === "moderate" ? "Cozy chatter" : null,
    row.price_level ? "$".repeat(row.price_level) : null,
  ].filter((tag): tag is string => Boolean(tag));
  const shop = {
    ...row,
    imageUrl,
    rating: Number(rating.toFixed(1)),
    tags,
    openingHours: "Hours not listed",
    closingDays: row.is_open ? "Marked open" : "Marked closed",
    specialties: row.accessibility_notes ? [row.accessibility_notes] : [],
  };

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-28 sm:px-8 lg:px-10">
        {/* Back Link */}
        <Link
          href="/directory"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-espresso transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Directory
        </Link>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] items-start">
          {/* Left Column: Image + Specialties */}
          <div className="space-y-8">
            <div className="relative aspect-[16/11] overflow-hidden rounded-xl border border-cream bg-cream shadow-soft group">
              <Image
                src={shop.imageUrl}
                unoptimized
                alt={`${shop.name} interior`}
                fill
                priority
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-espresso/90 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-cream shadow-md">
                <ShieldCheck className="h-3.5 w-3.5 text-crema" />
                {shop.verified_at ? `Community Verified · ${shop.city.split(" ")[0]}` : "Community Submitted"}
              </div>
            </div>

            {/* Signature Specialties Card */}
            {shop.specialties && shop.specialties.length > 0 && (
              <div className="rounded-xl border border-cream bg-cream/40 p-6 shadow-sm">
                <h3 className="flex items-center gap-2 font-display text-xl text-espresso mb-4">
                  <Coffee className="h-5 w-5 text-crema" />
                  Accessibility Notes
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {shop.specialties.map((specialty, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 rounded-lg border border-cream/80 bg-milk px-3.5 py-2.5 text-sm font-medium text-roast shadow-2xs hover:border-crema transition-colors"
                    >
                      <span className="h-2 w-2 rounded-full bg-crema shrink-0" />
                      <span>{specialty}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Details & Opening Hours */}
          <div className="space-y-6">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-berry">
                <MapPin className="h-4 w-4 shrink-0" />
                {shop.city}, {shop.country}
              </p>
              <h1 className="mt-2 font-display text-4xl sm:text-5xl text-espresso leading-tight">{shop.name}</h1>
              {shop.address && (
                <p className="mt-2 text-sm text-muted">
                  📍 {shop.address}
                </p>
              )}
            </div>

            {/* Community Rating & Tags Pill Bar */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-1.5 text-sm font-semibold text-cream shadow-xs">
                <Star className="h-4 w-4 fill-crema text-crema" />
                {shop.rating > 0 ? `${shop.rating} rating` : "No reviews yet"}
              </span>
              {shop.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-cream bg-cream px-3 py-1.5 text-xs font-semibold text-roast">
                  {tag}
                </span>
              ))}
            </div>

            {/* Prominent Opening & Closing Hours Box */}
            <div className="rounded-xl border border-crema/40 bg-gradient-to-br from-cream to-milk p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                    <Clock className="h-3.5 w-3.5 text-crema" />
                    Opening & Closing Hours
                  </p>
                  <p className="text-2xl font-display font-bold text-espresso">
                    {shop.openingHours || "8:00 AM – 10:00 PM"}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-crema/20 border border-crema/30 px-3 py-1 text-xs font-bold text-roast dark:text-crema">
                  {shop.closingDays || "Open All Days"}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="border-t border-cream/70 pt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">About The Space</h4>
              <p className="text-base leading-7 text-roast/90">
                {shop.description || "More details will be added as the community learns about this spot."}
              </p>
            </div>

            {/* Workspace & Comfort Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-lg border border-cream bg-milk p-3 text-center">
                <Wifi className="h-5 w-5 text-sage mx-auto mb-1" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">WiFi Speed</p>
                <p className="text-sm font-semibold text-espresso mt-0.5">
                  {shop.wifi_score ? `${shop.wifi_score}/5` : "Not listed"}
                </p>
              </div>
              <div className="rounded-lg border border-cream bg-milk p-3 text-center">
                <Zap className="h-5 w-5 text-crema mx-auto mb-1" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Power Outlets</p>
                <p className="text-sm font-semibold text-espresso mt-0.5">
                  {shop.power_outlets_score ? `${shop.power_outlets_score}/5` : "Not listed"}
                </p>
              </div>
              <div className="rounded-lg border border-cream bg-milk p-3 text-center">
                <Volume2 className="h-5 w-5 text-berry mx-auto mb-1" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Noise Level</p>
                <p className="text-sm font-semibold text-espresso mt-0.5 capitalize">
                  {shop.noise_level || "Not listed"}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-wrap gap-3">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.address}, ${shop.city}, ${shop.country}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 flex-1 min-w-[140px] items-center justify-center rounded-md bg-espresso px-4 text-sm font-semibold text-cream hover:bg-roast"
              >
                <Navigation className="h-4 w-4 mr-2" />
                Get Directions
              </a>
              <SaveShopButton shopId={shop.id} initialIsSaved={Boolean(savedShop)} />
            </div>
            <ShopReviewForm shopId={shop.id} existingReview={existingReview} />
            <section className="rounded-xl border border-cream bg-milk p-5">
              <h3 className="font-display text-2xl text-espresso">Community reviews</h3>
              {row.shop_reviews.length ? (
                <ul className="mt-4 space-y-4">
                  {row.shop_reviews.map((review) => (
                    <li key={`${review.author_id}-${review.created_at}`} className="border-t border-cream pt-4 first:border-0 first:pt-0">
                      <p className="text-sm font-semibold text-espresso">{review.rating} / 5 · Coffee community member</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">{review.body}</p>
                      <p className="mt-2 text-xs text-muted">{new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(review.created_at))}</p>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm text-muted">No reviews yet. Share the first one.</p>}
            </section>
            <ReportButton targetType="shop" targetId={shop.id} signedIn={Boolean(user)} />
          </div>
        </div>
      </section>
    </main>
  );
}

function ShopLoadMessage({ title, description }: { title: string; description: string }) {
  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <section className="mx-auto max-w-3xl px-6 pb-20 pt-32 text-center sm:px-8">
        <h1 className="font-display text-4xl text-espresso">{title}</h1>
        <p className="mt-3 text-muted">{description}</p>
        <Link href="/directory" className="mt-6 inline-flex rounded-md bg-espresso px-4 py-2 text-sm font-semibold text-cream">Back to directory</Link>
      </section>
    </main>
  );
}
