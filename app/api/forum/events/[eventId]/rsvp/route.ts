import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(_request: Request, context: { params: Promise<{ eventId: string }> }) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Events are not configured" }, { status: 503 });
  const { eventId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { error } = await supabase.from("forum_event_rsvps").upsert(
    { event_id: eventId, profile_id: user.id },
    { onConflict: "event_id,profile_id" }
  );
  if (error) return NextResponse.json({ error: "Could not save your RSVP" }, { status: 500 });
  return NextResponse.json({ rsvped: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ eventId: string }> }) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Events are not configured" }, { status: 503 });
  const { eventId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { error } = await supabase.from("forum_event_rsvps").delete().eq("event_id", eventId).eq("profile_id", user.id);
  if (error) return NextResponse.json({ error: "Could not remove your RSVP" }, { status: 500 });
  return NextResponse.json({ rsvped: false });
}
