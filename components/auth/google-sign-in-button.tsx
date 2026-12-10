"use client";

import { Chrome } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOAuthCallbackUrl } from "@/features/auth/redirect";

export function GoogleSignInButton({ isSignedIn = false, loading = false }: { isSignedIn?: boolean; loading?: boolean }) {
  async function handleAuth() {
    if (!isSupabaseConfigured()) {
      window.location.assign("/auth/setup");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (isSignedIn) {
      await supabase.auth.signOut();
      return;
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: getOAuthCallbackUrl(process.env.NEXT_PUBLIC_SITE_URL, window.location.origin) }
    });
    if (error || !data.url) {
      window.location.assign("/auth/setup?error=oauth_start_failed");
      return;
    }
    window.location.assign(data.url);
  }

  return (
    <Button type="button" onClick={() => void handleAuth()} disabled={loading}>
        <Chrome className="h-4 w-4" />
        {loading ? "Loading" : isSignedIn ? "Sign out" : "Sign in with Google"}
    </Button>
  );
}
