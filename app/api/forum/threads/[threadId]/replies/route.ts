import { NextResponse } from "next/server";
import { createReplySchema } from "@/features/forum/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const MAX_BODY_BYTES = 100_000;

export async function POST(request: Request, context: { params: Promise<{ threadId: string }> }) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Forum is not configured" }, { status: 503 });
  }

  const { threadId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) return NextResponse.json({ error: "Reply is too large" }, { status: 413 });

  let json: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Reply is too large" }, { status: 413 });
    }
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = json && typeof json === "object" && !Array.isArray(json)
    ? { ...(json as Record<string, unknown>), threadId }
    : { threadId };
  const parsed = createReplySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reply", issues: parsed.error.flatten() }, { status: 400 });
  }

  const { data: thread, error: threadError } = await supabase
    .from("forum_threads")
    .select("id,is_locked")
    .eq("id", threadId)
    .maybeSingle();
  if (threadError || !thread) return NextResponse.json({ error: "Discussion not found" }, { status: 404 });
  if (thread.is_locked) return NextResponse.json({ error: "This discussion is locked" }, { status: 409 });

  if (parsed.data.parentReplyId) {
    const { data: parent } = await supabase
      .from("forum_replies")
      .select("id")
      .eq("id", parsed.data.parentReplyId)
      .eq("thread_id", threadId)
      .maybeSingle();
    if (!parent) return NextResponse.json({ error: "Parent reply not found" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("forum_replies")
    .insert({
      thread_id: threadId,
      parent_reply_id: parsed.data.parentReplyId ?? null,
      author_id: user.id,
      body: parsed.data.body
    })
    .select("id")
    .single();

  if (error || !data) return NextResponse.json({ error: "Could not create the reply" }, { status: 500 });
  return NextResponse.json({ reply: data }, { status: 201 });
}
