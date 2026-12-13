"use client";

import { Chrome } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOAuthCallbackUrl } from "@/features/auth/redirect";
import { cn } from "@/lib/utils";

export function GoogleSignInButton({ isSignedIn = false, loading = false, compact = false }: { isSignedIn?: boolean; loading?: boolean; compact?: boolean }) {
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

  const label = loading ? "Opening portal" : isSignedIn ? "Leave the brewspace" : "Enter the brewspace";

  return (
    <button
      type="button"
      onClick={() => void handleAuth()}
      disabled={loading}
      aria-label={label}
      className={cn("google-gate", compact && "google-gate--compact")}
    >
      <span className="google-gate__sweep" aria-hidden="true" />
      <span className="google-gate__icon" aria-hidden="true"><Chrome className="h-4 w-4" /></span>
      <span className="google-gate__copy">
        <span className="google-gate__eyebrow">{isSignedIn ? "Member access" : "One tap away"}</span>
        <span className="google-gate__label">{label}</span>
      </span>
      <span className="google-gate__arrow" aria-hidden="true">↗</span>
    </button>
  );
}
