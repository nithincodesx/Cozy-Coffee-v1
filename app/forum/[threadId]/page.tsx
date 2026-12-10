import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { ForumRichText } from "@/components/forum/rich-text";
import { ForumVoteButton } from "@/components/forum/forum-vote-button";
import { ReplyForm } from "@/components/forum/reply-form";
import { ReportButton } from "@/components/forum/report-button";
import { getForumReplies, getForumThreadById } from "@/features/forum/queries";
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

export default async function ThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const { threadId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(threadId)) notFound();

  if (!isSupabaseConfigured()) {
    return (
      <main className="min-h-screen bg-milk">
        <SiteHeader />
        <section className="mx-auto max-w-3xl px-6 py-32 text-center">
          <h1 className="font-display text-3xl text-espresso">Discussion unavailable</h1>
          <p className="mt-3 text-sm text-muted">Connect Supabase to load public discussions.</p>
          <Link href="/forum" className="mt-5 inline-flex text-sm font-semibold text-berry underline underline-offset-4">Back to the forum</Link>
        </section>
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: { user } }, thread] = await Promise.all([
    supabase.auth.getUser(),
    getForumThreadById(supabase, threadId)
  ]);
  if (!thread) notFound();

  const replies = await getForumReplies(supabase, threadId);
  const [{ data: threadVotes }, replyVoteResult] = await Promise.all([
    supabase.from("forum_thread_votes").select("profile_id,value").eq("thread_id", threadId),
    replies.length > 0
      ? supabase.from("forum_reply_votes").select("profile_id,reply_id,value").in("reply_id", replies.map((reply) => reply.id))
      : Promise.resolve({ data: [] })
  ]);
  const replyVotes = replyVoteResult.data;
  const threadScore = (threadVotes ?? []).reduce((sum, vote) => sum + vote.value, 0);
  const threadUserVote = threadVotes?.find((vote) => vote.profile_id === user?.id)?.value ?? null;

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-6 pb-20 pt-28 sm:px-8">
        <Link href="/forum" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-espresso">
          <ChevronLeft className="h-4 w-4" />Back to Forum
        </Link>

        <article className="rounded-2xl border border-cream bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry">{thread.category?.name ?? "Coffee"}</p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-espresso sm:text-5xl">{thread.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span className="font-semibold text-espresso">{thread.author?.display_name ?? "Coffee member"}</span>
            <span>·</span><span>{relativeTime(thread.created_at)}</span>
            {thread.is_locked ? <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-semibold">Locked</span> : null}
          </div>
          <div className="mt-6 border-t border-cream pt-4"><ForumRichText value={thread.body} /></div>
          <div className="mt-5 flex items-center gap-4 border-t border-cream pt-4 text-sm text-muted">
            <ForumVoteButton target={{ type: "thread", id: thread.id }} score={threadScore} currentVote={threadUserVote} />
            <span className="inline-flex items-center gap-1.5"><MessageCircle className="h-4 w-4" />{replies.length} replies</span>
            <span className="ml-auto"><ReportButton targetType="thread" targetId={thread.id} signedIn={Boolean(user)} /></span>
          </div>
        </article>

        <section className="mt-8 space-y-4" aria-labelledby="replies-title">
          <h2 id="replies-title" className="font-display text-2xl text-espresso">Replies</h2>
          {replies.length === 0 ? <p className="rounded-xl border border-dashed border-crema/60 bg-cream p-5 text-sm text-muted">No replies yet. Start the conversation.</p> : null}
          {replies.map((reply) => {
            const votes = replyVotes?.filter((vote) => vote.reply_id === reply.id) ?? [];
            const score = votes.reduce((sum, vote) => sum + vote.value, 0);
            const currentVote = votes.find((vote) => vote.profile_id === user?.id)?.value ?? null;
            const author = Array.isArray(reply.author) ? reply.author[0] : reply.author;
            return (
              <article id={`reply-${reply.id}`} key={reply.id} className="rounded-xl border border-cream bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-espresso">{author?.display_name ?? "Coffee member"}</p>
                  <time className="text-xs text-muted">{relativeTime(reply.created_at)}</time>
                </div>
                <div className="mt-2"><ForumRichText value={reply.body} /></div>
                <div className="mt-3 flex items-center justify-between border-t border-cream pt-3">
                  <ForumVoteButton target={{ type: "reply", id: reply.id }} score={score} currentVote={currentVote} />
                  <ReportButton targetType="reply" targetId={reply.id} signedIn={Boolean(user)} />
                </div>
              </article>
            );
          })}
        </section>

        <div className="mt-8"><ReplyForm threadId={thread.id} signedIn={Boolean(user)} locked={thread.is_locked} /></div>
      </div>
    </main>
  );
}
