import { describe, it } from "vitest";
import { createSupabaseAdminClient } from "../../lib/supabase/admin";
import fs from "fs";
import path from "path";

// Load environment variables from .env.local
const envPath = path.resolve(__dirname, "../../.env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const parts = line.split("=");
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join("=").trim();
      process.env[key] = val;
    }
  });
}

describe("check-db", () => {
  it("queries the database", async () => {
    const supabase = createSupabaseAdminClient();
    const { data: shops, error: shopsError } = await supabase
      .from("coffee_shops")
      .select("*")
      .limit(10);
    
    console.log("SHOPS TARGET:", shops);
    console.log("SHOPS ERROR:", shopsError);

    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .limit(10);
    console.log("PROFILES:", profiles);
    console.log("PROFILES ERROR:", profilesError);
  });
});
