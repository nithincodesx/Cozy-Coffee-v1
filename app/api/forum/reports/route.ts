import { NextResponse } from "next/server";
import { createReportSchema } from "@/features/forum/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Reports are not configured" }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  let json: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > 8_000) return NextResponse.json({ error: "Report is too large" }, { status: 413 });
    json = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createReportSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid report", issues: parsed.error.flatten() }, { status: 400 });

  const { targetType, targetId, reason, details } = parsed.data;
  const lookup = targetType === "thread"
    ? await supabase.from("forum_threads").select("id").eq("id", targetId).maybeSingle()
    : targetType === "reply"
      ? await supabase.from("forum_replies").select("id").eq("id", targetId).maybeSingle()
      : targetType === "shop"
        ? await supabase.from("coffee_shops").select("id").eq("id", targetId).maybeSingle()
        : await supabase.from("profiles").select("id").eq("id", targetId).maybeSingle();

  if (lookup.error) return NextResponse.json({ error: "Could not validate report target" }, { status: 503 });
  if (!lookup.data) return NextResponse.json({ error: "Report target not found" }, { status: 404 });

  const { data, error } = await supabase.from("moderation_reports").insert({
    reporter_id: user.id,
    target_type: targetType,
    target_id: targetId,
    reason,
    details
  }).select("id").single();

  if (error || !data) return NextResponse.json({ error: "Could not submit report" }, { status: 500 });
  return NextResponse.json({ report: data }, { status: 201 });
}
