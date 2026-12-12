import { SiteHeader } from "@/components/layout/site-header";
import { BoldHero } from "@/components/home/bold-hero";
import { getHomeHighlights } from "@/features/home/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let highlights: Awaited<ReturnType<typeof getHomeHighlights>> = { shopCount: 0, shops: [], threads: [] };
  let hasLoadError = false;

  if (isSupabaseConfigured()) {
    try {
      highlights = await getHomeHighlights(await createSupabaseServerClient());
    } catch (error) {
      console.error("Error fetching home highlights from Supabase:", error);
      hasLoadError = true;
    }
  }

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <BoldHero shopCount={highlights.shopCount} />
      <section className="bg-milk px-6 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">From the community</p>
          <h2 className="mt-2 font-display text-4xl text-espresso">Fresh places and conversations.</h2>
          {hasLoadError || !isSupabaseConfigured() ? (
            <p className="mt-5 rounded-lg border border-cream bg-cream p-5 text-sm text-muted">
              {hasLoadError ? "Community highlights could not load right now." : "Connect Supabase and load the seeds to see community activity."}
            </p>
          ) : (
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <section className="rounded-xl border border-cream bg-cream p-6">
                <h3 className="font-display text-2xl text-espresso">Recent coffee shops</h3>
                {highlights.shops.length ? <ul className="mt-4 space-y-3">{highlights.shops.map((shop) => <li key={shop.id}><Link href={`/shops/${shop.slug}`} className="font-semibold text-espresso underline-offset-4 hover:underline">{shop.name}</Link><p className="text-sm text-muted">{shop.city}, {shop.country}</p></li>)}</ul> : <p className="mt-3 text-sm text-muted">No shops have been added yet. <Link href="/directory/add" className="font-semibold text-berry underline underline-offset-4">Add the first one</Link>.</p>}
              </section>
              <section className="rounded-xl border border-cream bg-cream p-6">
                <h3 className="font-display text-2xl text-espresso">Latest discussions</h3>
                {highlights.threads.length ? <ul className="mt-4 space-y-3">{highlights.threads.map((thread) => <li key={thread.id}><Link href={`/forum/${thread.id}`} className="font-semibold text-espresso underline-offset-4 hover:underline">{thread.title}</Link><p className="text-sm text-muted">Updated {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(thread.updated_at))}</p></li>)}</ul> : <p className="mt-3 text-sm text-muted">No discussions yet. <Link href="/forum" className="font-semibold text-berry underline underline-offset-4">Visit the forum</Link>.</p>}
              </section>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
