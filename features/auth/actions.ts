"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOAuthCallbackUrl } from "@/features/auth/redirect";
import { getSiteUrl } from "@/lib/site-url";

export async function signInWithGoogle() {
  if (!isSupabaseConfigured()) {
    redirect("/auth/setup");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: getOAuthCallbackUrl(getSiteUrl())
    }
  });

  if (error || !data.url) {
    redirect("/auth/setup?error=oauth_start_failed");
  }

  redirect(data.url);
}

export async function signOut() {
  if (!isSupabaseConfigured()) {
    redirect("/");
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
