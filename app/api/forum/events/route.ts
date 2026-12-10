import { NextResponse } from "next/server";
import { createEventSchema } from "@/features/forum/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Events are not configured" }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  let json: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > 8_000) return NextResponse.json({ error: "Event is too large" }, { status: 413 });
    json = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createEventSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid event", issues: parsed.error.flatten() }, { status: 400 });

  const { eventType, startsAt, isOnline, ...fields } = parsed.data;
  const { data, error } = await supabase.from("forum_events").insert({
    creator_id: user.id,
    ...fields,
    event_type: eventType,
    starts_at: startsAt,
    is_online: isOnline
  }).select("id").single();

  if (error || !data) return NextResponse.json({ error: "Could not create the event" }, { status: 500 });
  return NextResponse.json({ event: data }, { status: 201 });
}
