"use client";

import { Chrome } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const redirectTo = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_REDIRECT_TO ?? "https://raewimyhffilyahwdodm.supabase.co/auth/v1/callback";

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
    const { data } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (data.url) window.location.assign(data.url);
  }

  return (
    <Button type="button" onClick={() => void handleAuth()} disabled={loading}>
        <Chrome className="h-4 w-4" />
        {loading ? "Loading" : isSignedIn ? "Sign out" : "Sign in with Google"}
    </Button>
  );
}
