"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { shopReviewSchema } from "@/features/shops/schema";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type ExistingReview = { rating: number; body: string; visit_type?: string };

export function ShopReviewForm({ shopId, existingReview }: { shopId: string; existingReview?: ExistingReview }) {
  const router = useRouter();
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [body, setBody] = useState(existingReview?.body ?? "");
  const [visitType, setVisitType] = useState(existingReview?.visit_type ?? "solo");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    const parsed = shopReviewSchema.safeParse({ rating, body, visit_type: visitType });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your review and try again.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Reviews are unavailable until Supabase is configured.");
      return;
    }

    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/setup");
        return;
      }
      const { error: saveError } = await supabase.from("shop_reviews").upsert({
        shop_id: shopId,
        author_id: user.id,
        rating: parsed.data.rating,
        body: parsed.data.body,
        visit_type: parsed.data.visit_type
      }, { onConflict: "shop_id,author_id" });
      if (saveError) throw saveError;
      setNotice("Your review is saved.");
      router.refresh();
    } catch {
      setError("Could not save your review. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-xl border border-cream bg-cream p-5">
      <h3 className="font-display text-2xl text-espresso">{existingReview ? "Update your review" : "Write a review"}</h3>
      <form onSubmit={(event) => void submitReview(event)} className="mt-4 space-y-3">
        <label className="block text-sm font-semibold text-espresso">Your rating
          <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="mt-1 h-10 w-full rounded-md border border-cream bg-milk px-3 text-sm">
            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} {value === 1 ? "star" : "stars"}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold text-espresso">Visit type
          <select value={visitType} onChange={(event) => setVisitType(event.target.value)} className="mt-1 h-10 w-full rounded-md border border-cream bg-milk px-3 text-sm">
            <option value="solo">Solo</option><option value="work">Work</option><option value="friends">With friends</option><option value="date">Date</option><option value="takeaway">Takeaway</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-espresso">Your experience
          <textarea value={body} onChange={(event) => setBody(event.target.value)} minLength={8} maxLength={5000} required rows={4} className="mt-1 w-full rounded-md border border-cream bg-milk p-3 text-sm" placeholder="What should another coffee lover know?" />
        </label>
        <button type="submit" disabled={pending} className="rounded-md bg-espresso px-4 py-2 text-sm font-semibold text-cream disabled:opacity-50">{pending ? "Saving…" : existingReview ? "Update review" : "Post review"}</button>
        {notice ? <p role="status" className="text-sm text-green-800">{notice}</p> : null}
        {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      </form>
      <p className="mt-3 text-xs text-muted">Members can keep one review per shop. Sign in is required to post.</p>
    </section>
  );
}
