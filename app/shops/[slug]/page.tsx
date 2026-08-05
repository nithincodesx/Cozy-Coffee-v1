import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Star, Wifi, Clock, Zap, Volume2, Coffee, ChevronLeft, Navigation, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { featuredShops } from "@/lib/mock-data";

export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shop = featuredShops.find((item) => item.slug === slug);

  if (!shop) {
    notFound();
  }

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
                alt={`${shop.name} interior`}
                fill
                priority
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-espresso/90 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-cream shadow-md">
                <ShieldCheck className="h-3.5 w-3.5 text-crema" />
                Community Verified · {shop.city.split(' ')[0]}
              </div>
            </div>

            {/* Signature Specialties Card */}
            {shop.specialties && shop.specialties.length > 0 && (
              <div className="rounded-xl border border-cream bg-cream/40 p-6 shadow-sm">
                <h3 className="flex items-center gap-2 font-display text-xl text-espresso mb-4">
                  <Coffee className="h-5 w-5 text-crema" />
                  Signature Brews & Specialties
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
                {shop.rating} rating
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
                {shop.description || "A community-verified shop profile designed for meaningful decisions: espresso quality, seating, power, noise, accessibility, and the quiet rituals that make a place worth returning to."}
              </p>
            </div>

            {/* Workspace & Comfort Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-lg border border-cream bg-milk p-3 text-center">
                <Wifi className="h-5 w-5 text-sage mx-auto mb-1" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">WiFi Speed</p>
                <p className="text-sm font-semibold text-espresso mt-0.5">
                  {shop.wifiScore ? `${shop.wifiScore}/5` : "Fast"}
                </p>
              </div>
              <div className="rounded-lg border border-cream bg-milk p-3 text-center">
                <Zap className="h-5 w-5 text-crema mx-auto mb-1" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Power Outlets</p>
                <p className="text-sm font-semibold text-espresso mt-0.5">
                  {shop.powerOutletsScore ? `${shop.powerOutletsScore}/5` : "Ample"}
                </p>
              </div>
              <div className="rounded-lg border border-cream bg-milk p-3 text-center">
                <Volume2 className="h-5 w-5 text-berry mx-auto mb-1" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Noise Level</p>
                <p className="text-sm font-semibold text-espresso mt-0.5 capitalize">
                  {shop.noiseLevel || "Cozy"}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-wrap gap-3">
              <Button className="flex-1 min-w-[140px] bg-espresso text-cream hover:bg-roast">
                <Navigation className="h-4 w-4 mr-2" />
                Get Directions
              </Button>
              <Button variant="secondary" className="flex-1 min-w-[140px]">
                Save to Cozy List
              </Button>
              <Button variant="ghost" className="w-full sm:w-auto">
                Write Review
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
