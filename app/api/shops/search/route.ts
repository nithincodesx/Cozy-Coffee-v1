import { NextResponse } from "next/server";
import { shopSearchSchema } from "@/features/shops/schema";
import { searchCoffeeShops } from "@/features/shops/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = shopSearchSchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search filters", issues: parsed.error.flatten() }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Shop search is not configured" }, { status: 503 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const shops = await searchCoffeeShops(supabase, parsed.data);

    return NextResponse.json(
      { shops },
      {
        headers: {
          "Cache-Control": "s-maxage=30, stale-while-revalidate=120"
        }
      }
    );
  } catch {
    return NextResponse.json({ error: "Shop search is temporarily unavailable" }, { status: 503 });
  }
}
