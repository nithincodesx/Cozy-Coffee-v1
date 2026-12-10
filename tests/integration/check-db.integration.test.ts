import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";

const hasDatabaseCredentials = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

describe.skipIf(!hasDatabaseCredentials)("Supabase database integration", () => {
  it("can query the shop table without returning user records", async () => {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { error } = await supabase
      .from("coffee_shops")
      .select("id", { count: "exact", head: true })
      .limit(1);

    expect(error).toBeNull();
  });
});
