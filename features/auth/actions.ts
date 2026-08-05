"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const googleOAuthRedirectTo =
  process.env.NEXT_PUBLIC_GOOGLE_OAUTH_REDIRECT_TO ??
  "https://raewimyhffilyahwdodm.supabase.co/auth/v1/callback";

export async function signInWithGoogle() {
  if (!isSupabaseConfigured()) {
    redirect("/auth/setup");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: googleOAuthRedirectTo
    }
  });

  if (error || !data.url) {
    redirect(`/auth/setup?error=${encodeURIComponent(error?.message ?? "Google sign-in URL was not returned")}`);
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
