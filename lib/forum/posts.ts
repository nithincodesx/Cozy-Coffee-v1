import type { SupabaseClient } from "@supabase/supabase-js";
import type { ForumPost } from "@/types/supabase";

export async function getForumPosts(client: SupabaseClient): Promise<ForumPost[]> {
  const { data, error } = await client.from("posts").select("id,title,content,category,upvote_count,user_id,created_at,updated_at").order("created_at", { ascending: false }).limit(30);
  if (error) throw error;
  return (data ?? []) as ForumPost[];
}
