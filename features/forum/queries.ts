import type { SupabaseClient } from "@supabase/supabase-js";

export async function getRecentThreads(client: SupabaseClient, limit = 20) {
  const { data, error } = await client
    .from("forum_threads")
    .select("id,title,body,created_at,updated_at,author:profiles(username,display_name,avatar_url)")
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return data;
}
