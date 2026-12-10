import { NextResponse } from "next/server";
import { createThreadSchema } from "@/features/forum/schema";
import { getRecentForumThreads } from "@/features/forum/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const MAX_BODY_BYTES = 100_000;

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Forum is not configured" }, { status: 503 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const threads = await getRecentForumThreads(supabase);
    return NextResponse.json({ threads }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Forum is temporarily unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Forum is not configured" }, { status: 503 });
  }
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) return NextResponse.json({ error: "Thread is too large" }, { status: 413 });

  let json: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Thread is too large" }, { status: 413 });
    }
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createThreadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid thread", issues: parsed.error.flatten() }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("forum_threads")
    .insert({
      author_id: user.id,
      category_id: parsed.data.categoryId,
      title: parsed.data.title,
      body: parsed.data.body
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not create the thread" }, { status: 500 });
  }

  return NextResponse.json({ thread: data }, { status: 201 });
}
