"use client";

import { useCallback, useEffect, useState } from "react";
import { ThreadCard } from "@/components/forum/thread-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getForumPosts } from "@/lib/forum/posts";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { liveThreads } from "@/lib/mock-data";
import type { ForumPost } from "@/types/supabase";

function toCard(post: ForumPost) {
  return { id: post.id, title: post.title, category: post.category, replies: 0, participants: 0, lastActive: "Just now" };
}

export function ForumFeed() {
  const configured = isSupabaseConfigured();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(configured);

  const refresh = useCallback(async () => {
    if (!configured) return;
    const nextPosts = await getForumPosts(createSupabaseBrowserClient());
    setPosts(nextPosts);
    setLoading(false);
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    void refresh();
    const supabase = createSupabaseBrowserClient();
    const channel = supabase.channel("forum-feed").on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => void refresh()).subscribe();
    return () => void supabase.removeChannel(channel);
  }, [configured, refresh]);

  if (loading) {
    return <div className="mt-8 grid gap-4 lg:grid-cols-3">{Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-56" />)}</div>;
  }

  const threads = configured ? posts.map(toCard) : liveThreads;
  return <div className="mt-8 grid gap-4 lg:grid-cols-3">{threads.map((thread) => <ThreadCard key={thread.id} thread={thread} />)}</div>;
}
