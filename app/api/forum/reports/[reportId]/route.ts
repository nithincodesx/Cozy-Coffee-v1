import { NextResponse } from "next/server";
import { updateReportSchema } from "@/features/forum/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function PATCH(request: Request, context: { params: Promise<{ reportId: string }> }) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Moderation is not configured" }, { status: 503 });
  const { reportId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profileError) return NextResponse.json({ error: "Could not verify moderator access" }, { status: 503 });
  if (!profile || !["moderator", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Moderator access required" }, { status: 403 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = updateReportSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid moderation status" }, { status: 400 });

  const { error } = await supabase.from("moderation_reports").update({
    status: parsed.data.status,
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString()
  }).eq("id", reportId);
  if (error) return NextResponse.json({ error: "Could not update report" }, { status: 500 });
  return NextResponse.json({ status: parsed.data.status });
}
