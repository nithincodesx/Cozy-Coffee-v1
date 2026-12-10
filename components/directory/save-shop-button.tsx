"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function SaveShopButton({ shopId, initialIsSaved }: { shopId: string; initialIsSaved: boolean }) {
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function toggleSaved() {
    if (!isSupabaseConfigured()) {
      setError("Saving shops is unavailable until Supabase is configured.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/setup");
        return;
      }
      const result = isSaved
        ? await supabase.from("saved_shops").delete().eq("profile_id", user.id).eq("shop_id", shopId)
        : await supabase.from("saved_shops").insert({ profile_id: user.id, shop_id: shopId });
      if (result.error) throw result.error;
      setIsSaved(!isSaved);
      router.refresh();
    } catch {
      setError("Could not update your saved shops. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex-1 min-w-[140px]">
      <button type="button" onClick={() => void toggleSaved()} disabled={pending} aria-pressed={isSaved} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-cream bg-cream px-4 text-sm font-semibold text-espresso disabled:opacity-50">
        <Bookmark className="h-4 w-4" />{pending ? "Saving…" : isSaved ? "Saved to Cozy List" : "Save to Cozy List"}
      </button>
      {error ? <p role="alert" className="mt-1 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
