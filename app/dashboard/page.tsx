import { Bookmark, MapPin, MessageCircle, MessageSquareText, Star } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { getMemberKarma } from "@/features/forum/karma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

type ActivityItem = { id: string; title: string; href: string; detail: string; sortAt: string };

export default async function DashboardPage() {
  let signedIn = false;
  let loadError = false;
  let metrics = { shops: 0, threads: 0, replies: 0, saved: 0, reviews: 0, karma: 0 };
  let activity: ActivityItem[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data: { user } } = await supabase.auth.getUser();
      signedIn = Boolean(user);

      if (user) {
        const [shops, threads, replies, saved, reviews, recentThreads, recentShops, karma] = await Promise.all([
          supabase.from("coffee_shops").select("id", { count: "exact", head: true }).eq("created_by", user.id),
          supabase.from("forum_threads").select("id", { count: "exact", head: true }).eq("author_id", user.id),
          supabase.from("forum_replies").select("id", { count: "exact", head: true }).eq("author_id", user.id),
          supabase.from("saved_shops").select("shop_id", { count: "exact", head: true }).eq("profile_id", user.id),
          supabase.from("shop_reviews").select("id", { count: "exact", head: true }).eq("author_id", user.id),
          supabase.from("forum_threads").select("id,title,updated_at").eq("author_id", user.id).order("updated_at", { ascending: false }).limit(5),
          supabase.from("coffee_shops").select("id,name,slug,created_at").eq("created_by", user.id).order("created_at", { ascending: false }).limit(5),
          getMemberKarma(supabase, user.id)
        ]);

        if ([shops, threads, replies, saved, reviews, recentThreads, recentShops].some((result) => result.error)) {
          loadError = true;
        } else {
          metrics = {
            shops: shops.count ?? 0,
            threads: threads.count ?? 0,
            replies: replies.count ?? 0,
            saved: saved.count ?? 0,
            reviews: reviews.count ?? 0,
            karma
          };
          activity = [
            ...(recentThreads.data ?? []).map((thread) => ({
              id: `thread-${thread.id}`,
              title: thread.title,
              href: `/forum/${thread.id}`,
              detail: `Discussion · ${formatDate(thread.updated_at)}`,
              sortAt: thread.updated_at
            })),
            ...(recentShops.data ?? []).map((shop) => ({
              id: `shop-${shop.id}`,
              title: shop.name,
              href: `/shops/${shop.slug}`,
              detail: `Shop added · ${formatDate(shop.created_at)}`,
              sortAt: shop.created_at
            }))
          ].sort((a, b) => Date.parse(b.sortAt) - Date.parse(a.sortAt)).slice(0, 6);
        }
      }
    } catch (error) {
      console.error("Error fetching member dashboard data:", error);
      loadError = true;
    }
  }

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-6 pb-14 pt-28 sm:px-8 lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">Member dashboard</p>
          <h1 className="mt-3 font-display text-5xl text-espresso">Your coffee map, conversations, and impact.</h1>
          <p className="mt-4 max-w-2xl text-muted">A clear view of the places you share and the conversations you keep going.</p>
        </div>

        {!isSupabaseConfigured() || !signedIn ? (
          <div className="mt-8 rounded-lg border border-cream bg-cream p-8 text-center">
            <h2 className="font-display text-3xl text-espresso">Your coffee journey starts here.</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">Sign in to see your saved shops, discussions, and contributions.</p>
            <Link href="/auth/setup" className="mt-5 inline-flex rounded-md bg-espresso px-4 py-2 text-sm font-semibold text-cream">Set up sign-in</Link>
          </div>
        ) : loadError ? (
          <div role="status" className="mt-8 rounded-lg border border-cream bg-cream p-6 text-sm text-muted">Your activity could not load right now. Please try again in a moment.</div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <DashboardMetric icon={<MapPin className="h-5 w-5" />} label="Shops added" value={metrics.shops} />
              <DashboardMetric icon={<MessageSquareText className="h-5 w-5" />} label="Threads" value={metrics.threads} />
              <DashboardMetric icon={<MessageCircle className="h-5 w-5" />} label="Replies" value={metrics.replies} />
              <DashboardMetric icon={<Bookmark className="h-5 w-5" />} label="Saved shops" value={metrics.saved} />
              <DashboardMetric icon={<Star className="h-5 w-5" />} label="Reviews" value={metrics.reviews} />
              <DashboardMetric icon={<MessageCircle className="h-5 w-5" />} label="Forum karma" value={metrics.karma} />
            </div>

            <section className="mt-8 rounded-lg border border-cream bg-cream p-6">
              <h2 className="font-display text-3xl text-espresso">Your recent activity</h2>
              {activity.length ? (
                <ul className="mt-4 divide-y divide-cream">
                  {activity.map((item) => (
                    <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <Link href={item.href} className="font-semibold text-espresso underline-offset-4 hover:underline">{item.title}</Link>
                      <p className="mt-1 text-xs text-muted">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-4 rounded-md border border-dashed border-crema/70 p-6 text-center">
                  <p className="font-semibold text-espresso">Your activity will show up here.</p>
                  <p className="mt-1 text-sm text-muted">Add a coffee shop or join a discussion to get started.</p>
                  <div className="mt-4 flex justify-center gap-4 text-sm font-semibold text-berry">
                    <Link href="/directory/add">Add a shop</Link>
                    <Link href="/forum">Visit the forum</Link>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}

function DashboardMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-cream bg-cream p-5">
      <div className="grid h-11 w-11 place-items-center rounded-full bg-espresso text-crema">{icon}</div>
      <p className="mt-5 font-display text-4xl text-espresso">{value}</p>
      <p className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}
