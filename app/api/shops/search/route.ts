import { NextResponse } from "next/server";
import { shopSearchSchema } from "@/features/shops/schema";
import { searchCoffeeShops } from "@/features/shops/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = shopSearchSchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search filters", issues: parsed.error.flatten() }, { status: 400 });
  }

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
}
