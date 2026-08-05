"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PenLine, ThumbsUp, MessageCircle, BarChart3, Utensils, BookOpen, Pin, Lock, ChevronRight } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { PostStudio, type PostSubmissionData } from "@/components/forum/post-studio";
import { ForumSidebar } from "@/components/forum/forum-sidebar";
import { mockThreads, type Thread, type PollOption } from "@/lib/forum-mock";
import { getStoredThreads, saveStoredThreads } from "@/lib/forum-storage";
import { cn } from "@/lib/utils";

// ─── Poll Widget (inline in card) ────────────────────────────────────────────
function InlinePoll({ thread, onVote }: { thread: Thread; onVote: (threadId: string, optId: string) => void }) {
  const poll = thread.poll!;

  return (
    <div className="mt-3 space-y-2">
      {poll.options.map((opt: PollOption) => {
        const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
        const isVoted = poll.userVote === opt.id;
        const hasVoted = poll.userVote !== null;

        return (
          <button
            key={opt.id}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onVote(thread.id, opt.id); }}
            disabled={hasVoted}
            className={cn(
              "relative w-full overflow-hidden rounded-lg border px-3 py-2.5 text-left text-sm transition-all",
              isVoted ? "border-crema bg-cream" : "border-cream bg-milk hover:border-crema/50",
              hasVoted && !isVoted && "opacity-70"
            )}
          >
            {hasVoted && (
              <div
                className="absolute inset-0 bg-crema/10 transition-all"
                style={{ width: `${pct}%` }}
              />
            )}
            <div className="relative flex items-center justify-between">
              <span className={cn("font-medium", isVoted ? "text-crema" : "text-espresso")}>{opt.label}</span>
              {hasVoted && <span className="text-xs font-bold text-muted">{pct}%</span>}
            </div>
          </button>
        );
      })}
      <p className="text-[11px] text-muted">{poll.totalVotes} votes</p>
    </div>
  );
}

// ─── Recipe Preview ───────────────────────────────────────────────────────────
function RecipePreview({ thread }: { thread: Thread }) {
  const r = thread.recipe!;
  return (
    <div className="mt-3 rounded-xl border border-crema/30 bg-cream px-3 py-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5">
      {[
        ["🌍 Origin", r.beanOrigin],
        ["⚗️ Dose → Yield", `${r.dose} → ${r.yield}`],
        ["🌡️ Temp", r.waterTemp],
        ["⏱ Time", r.brewTime],
      ].map(([label, val]) => (
        <div key={label}>
          <p className="text-[9px] font-bold uppercase tracking-widest text-crema">{label}</p>
          <p className="text-xs text-roast leading-tight">{val}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Format icon ─────────────────────────────────────────────────────────────
const FORMAT_ICON = {
  text: <BookOpen className="h-3.5 w-3.5" />,
  recipe: <Utensils className="h-3.5 w-3.5" />,
  poll: <BarChart3 className="h-3.5 w-3.5" />,
};

// ─── Thread Card (enhanced) ───────────────────────────────────────────────────
function EnhancedThreadCard({
  thread,
  onUpvote,
  onVote,
}: {
  thread: Thread;
  onUpvote: (id: string) => void;
  onVote: (threadId: string, optId: string) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-cream bg-milk overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="p-5">
        {/* Top row */}
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {/* Channel badge */}
          <span className="rounded-full bg-cream px-2.5 py-0.5 text-[10px] font-bold text-crema">
            {thread.channel}
          </span>
          {/* Format badge */}
          <span className="inline-flex items-center gap-1 rounded-full border border-cream px-2 py-0.5 text-[10px] font-semibold text-muted">
            {FORMAT_ICON[thread.format]} {thread.format}
          </span>
          {thread.pinned && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-crema"><Pin className="h-3 w-3" /> Pinned</span>}
          {thread.locked && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted"><Lock className="h-3 w-3" /> Locked</span>}
          {thread.flair && <span className="rounded-full border border-cream px-2.5 py-0.5 text-[10px] font-semibold text-muted">{thread.flair}</span>}
        </div>

        {/* Author */}
        <div className="mb-2 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-[10px] font-bold text-crema">
            {thread.avatar}
          </div>
          <span className="text-xs font-semibold text-muted">{thread.author}</span>
          <span className="text-xs text-muted opacity-70">· {thread.lastActive}</span>
        </div>

        {/* Title */}
        <Link href={`/forum/${thread.id}`} className="group block">
          <h3 className="font-display text-xl leading-snug text-espresso group-hover:text-crema transition-colors">
            {thread.title}
          </h3>
        </Link>

        {/* Body */}
        {thread.body && (
          <p className="mt-2 line-clamp-2 text-sm text-muted leading-relaxed">{thread.body}</p>
        )}

        {/* Format-specific previews */}
        {thread.format === "poll" && thread.poll && (
          <InlinePoll thread={thread} onVote={onVote} />
        )}
        {thread.format === "recipe" && thread.recipe && (
          <RecipePreview thread={thread} />
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center gap-4 border-t border-cream pt-3">
          <button
            onClick={() => onUpvote(thread.id)}
            className={cn(
              "inline-flex items-center gap-1.5 text-sm font-semibold transition-colors",
              thread.userUpvoted ? "text-crema" : "text-muted hover:text-crema"
            )}
          >
            <ThumbsUp className="h-4 w-4" />
            {thread.upvotes}
          </button>
          <Link
            href={`/forum/${thread.id}`}
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-espresso"
          >
            <MessageCircle className="h-4 w-4" />
            {thread.replies} replies
          </Link>
          <Link
            href={`/forum/${thread.id}`}
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-crema hover:text-roast transition-colors"
          >
            Read more <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ForumPage() {
  const [threads, setThreads] = useState<Thread[]>(mockThreads);
  const [showStudio, setShowStudio] = useState(false);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);

  useEffect(() => {
    setThreads(getStoredThreads());
  }, []);

  function handleUpvote(id: string) {
    setThreads((prev) => {
      const updated = prev.map((t) =>
        t.id === id
          ? { ...t, upvotes: t.userUpvoted ? t.upvotes - 1 : t.upvotes + 1, userUpvoted: !t.userUpvoted }
          : t
      );
      saveStoredThreads(updated);
      return updated;
    });
  }

  function handleVote(threadId: string, optId: string) {
    setThreads((prev) => {
      const updated = prev.map((t) => {
        if (t.id !== threadId || !t.poll || t.poll.userVote !== null) return t;
        return {
          ...t,
          poll: {
            ...t.poll,
            userVote: optId,
            totalVotes: t.poll.totalVotes + 1,
            options: t.poll.options.map((o) =>
              o.id === optId ? { ...o, votes: o.votes + 1 } : o
            ),
          },
        };
      });
      saveStoredThreads(updated);
      return updated;
    });
  }

  function handleNewPost(data: PostSubmissionData) {
    const newThread: Thread = {
      id: `thread-${Date.now()}`,
      title: data.title,
      channel: data.channelLabel || "Brewing Methods",
      channelId: data.channelId || "ch-brewing",
      author: "You",
      avatar: "YO",
      role: "OP",
      format: data.format,
      body: data.body || "Shared a new roast!",
      upvotes: 1,
      userUpvoted: true,
      replies: 0,
      participants: 1,
      lastActive: "Just now",
      pinned: false,
      locked: false,
      reported: false,
      comments: [],
      recipe: data.recipe ? {
        grindSize: data.recipe.grindSize || "Medium-Fine",
        waterTemp: data.recipe.waterTemp || "93 °C",
        brewTime: data.recipe.brewTime || "3 min",
        beanOrigin: data.recipe.beanOrigin || "Ethiopia",
        dose: data.recipe.dose || "18 g",
        yield: data.recipe.yield || "250 mL",
      } : undefined,
      poll: data.poll ? {
        question: data.poll.question,
        options: data.poll.options.map((o) => ({ ...o, votes: 0 })),
        totalVotes: 0,
        userVote: null,
      } : undefined,
    };
    setThreads((prev) => {
      const updated = [newThread, ...prev];
      saveStoredThreads(updated);
      return updated;
    });
  }

  const filtered = activeChannelId
    ? threads.filter((t) => t.channelId === activeChannelId)
    : threads;

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />

      <div className="mx-auto max-w-7xl px-6 pb-20 pt-28 sm:px-8 lg:px-10">
        {/* Page header */}
        <div className="mb-8 flex flex-col gap-4 border-b border-cream pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-crema">☕ Community Forum</p>
            <h1 className="mt-2 font-display text-5xl text-espresso">
              Threaded conversations<br />for the coffee curious.
            </h1>
          </div>
          <button
            onClick={() => setShowStudio(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-espresso px-5 py-3 text-sm font-bold text-crema shadow-md hover:bg-roast transition-colors"
          >
            <PenLine className="h-4 w-4" />
            Draft a Roast
          </button>
        </div>

        {/* Two-column layout */}
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          {/* Feed */}
          <div className="space-y-4">
            {filtered.length === 0 && (
              <div className="rounded-xl border border-cream bg-milk py-16 text-center">
                <p className="text-muted">No posts in this channel yet. Be the first to brew something.</p>
              </div>
            )}
            <AnimatePresence>
              {filtered.map((thread) => (
                <EnhancedThreadCard
                  key={thread.id}
                  thread={thread}
                  onUpvote={handleUpvote}
                  onVote={handleVote}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <ForumSidebar
            activeChannelId={activeChannelId}
            onChannelSelect={setActiveChannelId}
          />
        </div>
      </div>

      {/* Post Studio modal */}
      <AnimatePresence>
        {showStudio && (
          <PostStudio
            key="studio"
            onClose={() => setShowStudio(false)}
            onSubmit={handleNewPost}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
