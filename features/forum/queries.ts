import type { SupabaseClient } from "@supabase/supabase-js";

type ProfileSummary = { username: string; display_name: string; avatar_url: string | null } | null;
type ForumThreadRow = {
  id: string;
  author_id: string;
  title: string;
  body: unknown;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
  author: ProfileSummary;
  category: { name: string } | null;
};

export function richTextToPlainText(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const node = value as { text?: unknown; content?: unknown };
  const ownText = typeof node.text === "string" ? node.text : "";
  const children = Array.isArray(node.content) ? node.content.map(richTextToPlainText).filter(Boolean).join(" ") : "";
  return [ownText, children].filter(Boolean).join(" ").trim();
}

function summarizeThread(row: ForumThreadRow, replyRows: Array<{ thread_id: string; author_id: string }>) {
  const threadReplies = replyRows.filter((reply) => reply.thread_id === row.id);
  return {
    ...row,
    body_text: richTextToPlainText(row.body),
    reply_count: threadReplies.length,
    participant_count: new Set([row.author_id, ...threadReplies.map((reply) => reply.author_id)]).size
  };
}

export async function getForumCategories(client: SupabaseClient) {
  const { data, error } = await client.from("forum_categories").select("id,name,slug").order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function getRecentForumThreads(client: SupabaseClient, limit = 30) {
  const { data, error } = await client
    .from("forum_threads")
    .select("id,author_id,title,body,is_locked,created_at,updated_at,author:profiles(username,display_name,avatar_url),category:forum_categories(name)")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  const rows = (data ?? []) as unknown as ForumThreadRow[];
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const { data: replies, error: replyError } = await client.from("forum_replies").select("thread_id,author_id").in("thread_id", ids);
  if (replyError) throw replyError;
  return rows.map((row) => summarizeThread(row, replies ?? []));
}

export async function getForumThreadById(client: SupabaseClient, threadId: string) {
  const { data, error } = await client
    .from("forum_threads")
    .select("id,author_id,title,body,is_locked,created_at,updated_at,author:profiles(username,display_name,avatar_url),category:forum_categories(name)")
    .eq("id", threadId)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as ForumThreadRow | null;
}

export async function getForumReplies(client: SupabaseClient, threadId: string) {
  const { data, error } = await client
    .from("forum_replies")
    .select("id,thread_id,parent_reply_id,body,author_id,created_at,author:profiles(username,display_name,avatar_url)")
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getUpcomingForumEvents(client: SupabaseClient, profileId?: string) {
  const { data, error } = await client
    .from("forum_events")
    .select("id,title,description,event_type,starts_at,location,is_online,creator_id,creator:profiles(display_name)")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(6);
  if (error) throw error;
  const events = data ?? [];
  if (events.length === 0) return [];

  const { data: rsvps, error: rsvpError } = await client
    .from("forum_event_rsvps")
    .select("event_id,profile_id")
    .in("event_id", events.map((event) => event.id));
  if (rsvpError) throw rsvpError;

  return events.map((event) => {
    const eventRsvps = (rsvps ?? []).filter((rsvp) => rsvp.event_id === event.id);
    const creator = Array.isArray(event.creator) ? event.creator[0] : event.creator;
    return {
      ...event,
      creator_name: creator?.display_name ?? "Coffee member",
      attendee_count: eventRsvps.length,
      is_rsvped: profileId ? eventRsvps.some((rsvp) => rsvp.profile_id === profileId) : false
    };
  });
}

export async function getModerationReports(client: SupabaseClient) {
  const { data, error } = await client
    .from("moderation_reports")
    .select("id,reporter_id,target_type,target_id,reason,details,status,created_at")
    .in("status", ["open", "reviewing"])
    .order("created_at", { ascending: true })
    .limit(100);
  if (error) throw error;
  const reports = data ?? [];
  const replyIds = reports.filter((report) => report.target_type === "reply").map((report) => report.target_id);
  const shopIds = reports.filter((report) => report.target_type === "shop").map((report) => report.target_id);
  let replyTargetRows: { id: string; thread_id: string }[] = [];
  let shopTargetRows: { id: string; slug: string }[] = [];
  if (replyIds.length) {
    const { data: rows, error: lookupError } = await client
      .from("forum_replies")
      .select("id,thread_id")
      .in("id", replyIds);
    if (lookupError) throw lookupError;
    replyTargetRows = rows ?? [];
  }
  if (shopIds.length) {
    const { data: rows, error: lookupError } = await client
      .from("coffee_shops")
      .select("id,slug")
      .in("id", shopIds);
    if (lookupError) throw lookupError;
    shopTargetRows = rows ?? [];
  }
  const replyTargets = new Map(replyTargetRows.map((reply) => [reply.id, `/forum/${reply.thread_id}#reply-${reply.id}`]));
  const shopTargets = new Map(shopTargetRows.map((shop) => [shop.id, `/shops/${shop.slug}`]));
  return reports.map((report) => ({
    ...report,
    target_href: report.target_type === "thread"
      ? `/forum/${report.target_id}`
      : report.target_type === "reply"
        ? replyTargets.get(report.target_id) ?? null
        : report.target_type === "shop"
          ? shopTargets.get(report.target_id) ?? null
          : null
  }));
}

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
