import { NextResponse } from "next/server";
import { createThreadSchema } from "@/features/forum/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = createThreadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid thread", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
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

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ thread: data }, { status: 201 });
}
