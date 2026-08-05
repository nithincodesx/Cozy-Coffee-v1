"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { ThumbsUp, MessageCircle, BarChart3, ChevronLeft, Lock, Pin, Utensils, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { CommentThread } from "@/components/forum/comment-thread";
import { ModToolkit } from "@/components/forum/mod-toolkit";
import { mockThreads, type PollOption } from "@/lib/forum-mock";
import { getStoredThreads, saveStoredThreads } from "@/lib/forum-storage";
import { cn } from "@/lib/utils";

const FORMAT_ICON = {
  text: <BookOpen className="h-4 w-4" />,
  recipe: <Utensils className="h-4 w-4" />,
  poll: <BarChart3 className="h-4 w-4" />,
};

// ─── Full Poll (thread detail) ────────────────────────────────────────────────
function FullPoll({
  options,
  totalVotes,
  userVote,
  onVote,
}: {
  options: PollOption[];
  totalVotes: number;
  userVote: string | null;
  onVote: (optId: string) => void;
}) {
  const hasVoted = userVote !== null;

  return (
    <div className="mt-6 rounded-2xl border border-crema/30 bg-cream p-5">
      <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-crema">
        <BarChart3 className="inline h-3.5 w-3.5 mr-1" />Community Poll
      </p>
      <div className="mt-3 space-y-2.5">
        {options.map((opt) => {
          const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
          const isVoted = userVote === opt.id;

          return (
            <button
              key={opt.id}
              onClick={() => onVote(opt.id)}
              disabled={hasVoted}
              className={cn(
                "relative w-full overflow-hidden rounded-xl border px-4 py-3 text-left transition-all",
                isVoted ? "border-crema bg-milk" : "border-cream bg-milk hover:border-crema/50",
                hasVoted && !isVoted && "opacity-70"
              )}
            >
              {hasVoted && (
                <div
                  className="absolute inset-0 rounded-xl bg-crema/12 transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              )}
              <div className="relative flex items-center justify-between">
                <span className={cn("font-semibold", isVoted ? "text-crema" : "text-espresso")}>{opt.label}</span>
                {hasVoted && (
                  <span className={cn("text-sm font-bold", isVoted ? "text-crema" : "text-muted")}>{pct}%</span>
                )}
              </div>
              {hasVoted && (
                <div className="relative mt-0.5 text-xs text-muted">{opt.votes} votes</div>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">{totalVotes} total votes</p>
    </div>
  );
}

// ─── Recipe Card (thread detail) ──────────────────────────────────────────────
function BrewRecipeCard({ recipe }: { recipe: NonNullable<(typeof mockThreads)[0]["recipe"]> }) {
  const fields = [
    ["🌍 Bean Origin", recipe.beanOrigin],
    ["⚗️ Dose", recipe.dose],
    ["💧 Yield", recipe.yield],
    ["🌡️ Water Temp", recipe.waterTemp],
    ["⏱ Brew Time", recipe.brewTime],
    ["⚙️ Grind Size", recipe.grindSize],
  ];

  return (
    <div className="mt-6 rounded-2xl border border-crema/30 bg-cream p-5">
      <p className="mb-4 text-[10px] font-bold uppercase tracking-widest text-crema">
        <Utensils className="inline h-3.5 w-3.5 mr-1" />Brew Recipe Card
      </p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {fields.map(([label, val]) => (
          <div key={label} className="rounded-xl bg-milk p-3 border border-cream">
            <p className="text-[9px] font-bold uppercase tracking-wider text-crema">{label}</p>
            <p className="mt-1 text-sm font-semibold text-espresso leading-snug">{val}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Thread Detail Page ────────────────────────────────────────────────────────
export default function ThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const { threadId } = use(params);
  const [allThreads, setAllThreads] = useState(mockThreads);

  useEffect(() => {
    setAllThreads(getStoredThreads());
  }, []);

  const thread = allThreads.find((t) => t.id === threadId) ?? allThreads[0];
  const isMod = true; // Would be wired to auth roles in production

  const [upvoted, setUpvoted] = useState(thread.userUpvoted);
  const [upvotes, setUpvotes] = useState(thread.upvotes);
  const [poll, setPoll] = useState(thread.poll);

  useEffect(() => {
    setUpvoted(thread.userUpvoted);
    setUpvotes(thread.upvotes);
    setPoll(thread.poll);
  }, [thread]);

  function handleVote(optId: string) {
    if (!poll || poll.userVote !== null) return;
    const newPoll = {
      ...poll,
      userVote: optId,
      totalVotes: poll.totalVotes + 1,
      options: poll.options.map((o) => (o.id === optId ? { ...o, votes: o.votes + 1 } : o)),
    };
    setPoll(newPoll);
    const updated = allThreads.map(t => t.id === threadId ? { ...t, poll: newPoll } : t);
    setAllThreads(updated);
    saveStoredThreads(updated);
  }

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />

      <div className="mx-auto max-w-4xl px-6 pb-24 pt-28 sm:px-8">
        {/* Back */}
        <Link
          href="/forum"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-espresso transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Forum
        </Link>

        {/* Thread meta */}
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-crema">{thread.channel}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-cream px-2.5 py-1 text-xs font-semibold text-muted">
            {FORMAT_ICON[thread.format]} {thread.format}
          </span>
          {thread.pinned && <span className="text-xs font-bold text-crema">📌 Pinned</span>}
          {thread.locked && <span className="text-xs font-bold text-muted"><Lock className="inline h-3 w-3 mr-0.5" />Locked</span>}
        </div>

        {/* Author */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-sm font-bold text-crema">
            {thread.avatar}
          </div>
          <div>
            <p className="text-sm font-semibold text-espresso">{thread.author}</p>
            <p className="text-xs text-muted">{thread.lastActive}</p>
          </div>
        </div>

        {/* Title */}
        <h1 className="font-display text-4xl leading-tight text-espresso sm:text-5xl">{thread.title}</h1>

        {/* Body */}
        {thread.body && (
          <p className="mt-5 text-lg leading-8 text-roast">{thread.body}</p>
        )}

        {/* Format-specific content */}
        {thread.format === "poll" && poll && (
          <FullPoll
            options={poll.options}
            totalVotes={poll.totalVotes}
            userVote={poll.userVote}
            onVote={handleVote}
          />
        )}
        {thread.format === "recipe" && thread.recipe && (
          <BrewRecipeCard recipe={thread.recipe} />
        )}

        {/* Upvote bar */}
        <div className="mt-6 flex items-center gap-4 rounded-xl border border-cream bg-milk px-5 py-3.5">
          <button
            onClick={() => {
              const nextVal = !upvoted;
              const nextCount = nextVal ? upvotes + 1 : upvotes - 1;
              setUpvoted(nextVal);
              setUpvotes(nextCount);
              const updated = allThreads.map(t => t.id === threadId ? { ...t, upvotes: nextCount, userUpvoted: nextVal } : t);
              setAllThreads(updated);
              saveStoredThreads(updated);
            }}
            className={cn(
              "inline-flex items-center gap-2 text-sm font-bold transition-colors",
              upvoted ? "text-crema" : "text-muted hover:text-crema"
            )}
          >
            <ThumbsUp className="h-5 w-5" />
            {upvotes} upvotes
          </button>
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <MessageCircle className="h-4 w-4" />
            {thread.comments.length} replies
          </span>
          <span className="ml-auto text-xs text-muted">{thread.participants} members joined</span>
        </div>

        {/* Divider */}
        <div className="my-8 border-t border-cream" />

        {/* Comment Thread */}
        <h2 className="mb-5 font-display text-2xl text-espresso">
          Replies <span className="text-crema">({thread.comments.length})</span>
        </h2>
        <CommentThread initialComments={thread.comments} threadId={thread.id} />
      </div>

      {/* Mod Toolkit */}
      {isMod && <ModToolkit threadId={thread.id} threadTitle={thread.title} />}
    </main>
  );
}
