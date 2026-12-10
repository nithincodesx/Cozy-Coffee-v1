import Link from "next/link";
import { MessageCircle, UsersRound } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { CreateThreadForm } from "@/components/forum/create-thread-form";
import { EventsPanel } from "@/components/forum/events-panel";
import { getForumCategories, getRecentForumThreads, getUpcomingForumEvents } from "@/features/forum/queries";
import { getMemberKarma } from "@/features/forum/karma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function relativeTime(value: string) {
  const elapsed = Date.now() - new Date(value).getTime();
  const hours = Math.floor(elapsed / 3_600_000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default async function ForumPage() {
  let threads: Awaited<ReturnType<typeof getRecentForumThreads>> = [];
  let categories: Awaited<ReturnType<typeof getForumCategories>> = [];
  let events: Awaited<ReturnType<typeof getUpcomingForumEvents>> = [];
  let signedIn = false;
  let isModerator = false;
  let karma = 0;
  let unavailable = !isSupabaseConfigured();

  if (!unavailable) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = user
        ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
        : { data: null };
      const [threadRows, categoryRows, eventRows, memberKarma] = await Promise.all([
        getRecentForumThreads(supabase),
        getForumCategories(supabase),
        getUpcomingForumEvents(supabase, user?.id),
        user ? getMemberKarma(supabase, user.id) : Promise.resolve(0)
      ]);
      signedIn = Boolean(user);
      isModerator = profile?.role === "moderator" || profile?.role === "admin";
      threads = threadRows;
      categories = categoryRows;
      events = eventRows;
      karma = memberKarma;
    } catch {
      unavailable = true;
    }
  }

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <section className="border-b border-cream bg-espresso">
        <div className="mx-auto max-w-7xl px-6 pb-12 pt-28 sm:px-8 lg:px-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#d8a15d]">The coffee community</p>
          <h1 className="mt-3 font-display text-5xl leading-tight tracking-tight text-cream">Conversations worth brewing.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#d9c4b0]">
            Ask a question, share a technique, and learn from coffee people around the world.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-10">
        <section aria-labelledby="forum-feed-title">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">Community discussions</p>
              <h2 id="forum-feed-title" className="mt-1 font-display text-3xl text-espresso">Latest conversations</h2>
            </div>
            <span className="text-sm text-muted">{threads.length} discussions</span>
          </div>

          {unavailable ? (
            <div className="rounded-xl border border-cream bg-white p-6 text-sm text-muted">
              The forum is unavailable right now. Connect Supabase to load public discussions.
            </div>
          ) : threads.length === 0 ? (
            <div className="rounded-xl border border-dashed border-crema/60 bg-cream p-8 text-center">
              <p className="font-display text-2xl text-espresso">The first conversation starts here.</p>
              <p className="mt-2 text-sm text-muted">Start a discussion and invite the community in.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {threads.map((thread) => (
                <Link key={thread.id} href={`/forum/${thread.id}`} className="block rounded-xl border border-cream bg-white p-5 transition-colors hover:bg-cream">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry">{thread.category?.name ?? "Coffee"}</p>
                  <h3 className="mt-2 font-display text-2xl leading-tight text-espresso">{thread.title}</h3>
                  {thread.body_text ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{thread.body_text}</p> : null}
                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-muted">
                    <span>{thread.author?.display_name ?? "Coffee member"}</span>
                    <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" />{thread.reply_count} replies</span>
                    <span className="inline-flex items-center gap-1"><UsersRound className="h-3.5 w-3.5" />{thread.participant_count} people</span>
                    <span>{relativeTime(thread.updated_at)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl border border-cream bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry">Your forum karma</p>
            <p className="mt-2 font-display text-4xl text-espresso">{signedIn ? karma.toLocaleString() : "—"}</p>
            <p className="mt-1 text-sm text-muted">Community votes on your threads and replies.</p>
            {!signedIn ? <Link href="/auth/setup" className="mt-3 inline-flex text-sm font-semibold text-berry underline underline-offset-4">Sign in to join in</Link> : null}
          </section>
          <CreateThreadForm categories={categories} signedIn={signedIn} />
          <EventsPanel events={events} signedIn={signedIn} />
          {isModerator ? <Link href="/dashboard/moderation" className="block rounded-lg border border-cream bg-white px-4 py-3 text-sm font-semibold text-berry hover:bg-cream">Open moderation queue</Link> : null}
          <div className="rounded-xl border border-cream bg-white p-5">
            <h2 className="font-display text-xl text-espresso">A good place to start</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Share what you tried, include the brew details, and leave room for other people to add their experience.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
