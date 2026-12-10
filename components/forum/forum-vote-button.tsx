"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUp } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type VoteTarget =
  | { type: "thread"; id: string }
  | { type: "reply"; id: string };

export function ForumVoteButton({ target, score, currentVote }: { target: VoteTarget; score: number; currentVote: number | null }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function vote() {
    if (!isSupabaseConfigured()) {
      setError("Voting is unavailable until Supabase is configured.");
      return;
    }
    setError("");
    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/setup");
        return;
      }

      if (currentVote === 1) {
        const result = target.type === "thread"
          ? await supabase.from("forum_thread_votes").delete().eq("profile_id", user.id).eq("thread_id", target.id)
          : await supabase.from("forum_reply_votes").delete().eq("profile_id", user.id).eq("reply_id", target.id);
        const deleteError = result.error;
        if (deleteError) throw deleteError;
      } else {
        const result = target.type === "thread"
          ? await supabase.from("forum_thread_votes").upsert({ profile_id: user.id, thread_id: target.id, value: 1 }, { onConflict: "profile_id,thread_id" })
          : await supabase.from("forum_reply_votes").upsert({ profile_id: user.id, reply_id: target.id, value: 1 }, { onConflict: "profile_id,reply_id" });
        const upsertError = result.error;
        if (upsertError) throw upsertError;
      }
      router.refresh();
    } catch {
      setError("Could not save your vote. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button type="button" onClick={() => void vote()} disabled={pending} aria-pressed={currentVote === 1} className={`inline-flex items-center gap-1.5 text-sm font-semibold ${currentVote === 1 ? "text-crema" : "text-muted hover:text-crema"}`}>
        <ThumbsUp className="h-4 w-4" />{score}
      </button>
      {error ? <span role="alert" className="mt-1 text-xs text-red-700">{error}</span> : null}
    </span>
  );
}
