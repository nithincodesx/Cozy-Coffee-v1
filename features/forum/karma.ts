import type { SupabaseClient } from "@supabase/supabase-js";

export async function getMemberKarma(client: SupabaseClient, profileId: string): Promise<number> {
  const [threads, replies] = await Promise.all([
    client.from("forum_threads").select("id").eq("author_id", profileId),
    client.from("forum_replies").select("id").eq("author_id", profileId)
  ]);
  if (threads.error) throw threads.error;
  if (replies.error) throw replies.error;

  const threadIds = (threads.data ?? []).map((thread) => thread.id);
  const replyIds = (replies.data ?? []).map((reply) => reply.id);
  const [threadVotes, replyVotes] = await Promise.all([
    threadIds.length
      ? client.from("forum_thread_votes").select("value").in("thread_id", threadIds)
      : Promise.resolve({ data: [], error: null }),
    replyIds.length
      ? client.from("forum_reply_votes").select("value").in("reply_id", replyIds)
      : Promise.resolve({ data: [], error: null })
  ]);
  if (threadVotes.error) throw threadVotes.error;
  if (replyVotes.error) throw replyVotes.error;

  return [...(threadVotes.data ?? []), ...(replyVotes.data ?? [])]
    .reduce((total, vote) => total + vote.value, 0);
}
