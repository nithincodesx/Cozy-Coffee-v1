"use client";

import { Coffee, MapPin, MessageCircle, Pencil, Send, ThumbsUp } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getMemberKarma } from "@/features/forum/karma";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/types/supabase";
import Link from "next/link";

type ProfileDraft = Pick<Profile, "display_name" | "avatar_url" | "bio" | "home_city">;
type SavedShop = { id: string; name: string; slug: string };

const emptyProfile: ProfileDraft = { display_name: "Coffee member", avatar_url: null, bio: null, home_city: null };

export function ProfileDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileDraft>(emptyProfile);
  const [draft, setDraft] = useState<ProfileDraft>(emptyProfile);
  const [activity, setActivity] = useState({ threads: 0, replies: 0, addedShopCount: 0, karma: 0, savedShops: [] as SavedShop[], addedShops: [] as SavedShop[] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      setNotice(null);
      try {
        const supabase = createSupabaseBrowserClient();
        const [profileResult, threadResult, replyResult, savedResult, karmaResult, addedShopsResult] = await Promise.all([
          supabase.from("profiles").select("display_name,avatar_url,bio,home_city").eq("id", user.id).single(),
          supabase.from("forum_threads").select("id", { count: "exact", head: true }).eq("author_id", user.id),
          supabase.from("forum_replies").select("id", { count: "exact", head: true }).eq("author_id", user.id),
          supabase.from("saved_shops").select("shop_id").eq("profile_id", user.id),
          getMemberKarma(supabase, user.id),
          supabase.from("coffee_shops").select("id,name,slug", { count: "exact" }).eq("created_by", user.id).order("created_at", { ascending: false }).limit(6)
        ]);

        if (!active) return;
        if (profileResult.error || threadResult.error || replyResult.error || savedResult.error || addedShopsResult.error) {
          setNotice("Your profile activity could not load right now. Please try again.");
          setLoading(false);
          return;
        }

        const savedIds = (savedResult.data ?? []).map((row) => row.shop_id);
        const shopsResult = savedIds.length
          ? await supabase.from("coffee_shops").select("id,name,slug").in("id", savedIds)
          : { data: [], error: null };
        if (!active) return;
        if (shopsResult.error) {
          setNotice("Your saved shops could not load right now. Please try again.");
          setLoading(false);
          return;
        }

        const next = (profileResult.data as ProfileDraft | null) ?? {
          ...emptyProfile,
          display_name: user.user_metadata.full_name ?? user.email?.split("@")[0] ?? "Coffee member"
        };
        setProfile(next);
        setDraft(next);
        setActivity({
          threads: threadResult.count ?? 0,
          replies: replyResult.count ?? 0,
          addedShopCount: addedShopsResult.count ?? 0,
          karma: karmaResult,
          savedShops: (shopsResult.data ?? []) as SavedShop[],
          addedShops: (addedShopsResult.data ?? []) as SavedShop[]
        });
        setLoading(false);
      } catch {
        if (!active) return;
        setNotice("Your profile activity could not load right now. Please try again.");
        setLoading(false);
      }
    };
    void loadProfile();
    return () => { active = false; };
  }, [user]);

  async function saveProfile() {
    if (!user) return;
    if (draft.avatar_url && !isAllowedAvatarUrl(draft.avatar_url)) {
      setNotice("Use a Supabase Storage or Google profile image URL for your avatar.");
      return;
    }
    const previous = profile;
    setProfile(draft);
    setSaving(true);
    setNotice(null);
    const { error } = await createSupabaseBrowserClient().from("profiles").update(draft).eq("id", user.id);
    if (error) {
      setProfile(previous);
      setNotice("Your changes could not be saved. Please try again.");
    } else {
      setNotice("Profile updated.");
    }
    setSaving(false);
  }

  if (loading) return <div className="grid gap-5 lg:grid-cols-[0.72fr_1.28fr]"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>;

  return (
    <div className="grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
      <section className="rounded-lg border border-cream bg-cream p-6">
        <div className="flex items-center gap-4"><div className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-roast font-display text-2xl text-cream">{profile.avatar_url ? <Image src={profile.avatar_url} alt="" fill sizes="64px" className="object-cover" /> : profile.display_name.slice(0, 1).toUpperCase()}</div><div><h2 className="font-display text-3xl text-espresso">{profile.display_name}</h2><p className="text-sm text-muted">{profile.home_city || "Coffee community member"}</p></div></div>
        <p className="mt-5 text-sm leading-6 text-muted">{profile.bio || "Add a short note about what you are brewing, exploring, or learning."}</p>
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-cream pt-5 sm:grid-cols-4"><Journey icon={<MessageCircle className="h-4 w-4" />} label="Threads" value={activity.threads} /><Journey icon={<ThumbsUp className="h-4 w-4" />} label="Replies" value={activity.replies} /><Journey icon={<MapPin className="h-4 w-4" />} label="Shops added" value={activity.addedShopCount} /><Journey icon={<Coffee className="h-4 w-4" />} label="Karma" value={activity.karma} /></div>
      </section>
      <section className="rounded-lg border border-cream bg-cream p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry">Settings</p><h2 className="mt-1 font-display text-3xl text-espresso">Make it yours.</h2></div><Pencil className="h-5 w-5 text-roast" /></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label="Display name" value={draft.display_name} onChange={(display_name) => setDraft({ ...draft, display_name })} /><Field label="Home city" value={draft.home_city ?? ""} onChange={(home_city) => setDraft({ ...draft, home_city: home_city || null })} /></div>
        <div className="mt-4"><Field label="Avatar image URL" value={draft.avatar_url ?? ""} onChange={(avatar_url) => setDraft({ ...draft, avatar_url: avatar_url || null })} /></div>
        <label className="mt-4 block text-sm font-semibold text-espresso">Bio<textarea value={draft.bio ?? ""} maxLength={500} onChange={(event) => setDraft({ ...draft, bio: event.target.value || null })} className="mt-2 min-h-28 w-full rounded-md border border-cream bg-milk p-3 text-sm text-ink outline-none ring-roast/30 focus:ring-2" /></label>
        <div className="mt-5 flex items-center gap-4"><Button onClick={() => void saveProfile()} disabled={saving}><Send className="h-4 w-4" />{saving ? "Saving" : "Save changes"}</Button>{notice && <p role="status" className="text-sm text-muted">{notice}</p>}</div>
      </section>
      <section className="rounded-lg border border-cream bg-cream p-6 lg:col-span-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry">Your activity</p>
        <h2 className="mt-1 font-display text-3xl text-espresso">Your coffee journey.</h2>
        {activity.savedShops.length || activity.addedShops.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div><h3 className="font-semibold text-espresso">Saved shops</h3>{activity.savedShops.length ? <ul className="mt-2 space-y-2">{activity.savedShops.map((shop) => <li key={shop.id}><Link href={`/shops/${shop.slug}`} className="text-sm font-medium text-berry underline-offset-4 hover:underline">{shop.name}</Link></li>)}</ul> : <p className="mt-2 text-sm text-muted">No saved shops yet.</p>}</div>
            <div><h3 className="font-semibold text-espresso">Recent shops you added</h3>{activity.addedShops.length ? <ul className="mt-2 space-y-2">{activity.addedShops.map((shop) => <li key={shop.id}><Link href={`/shops/${shop.slug}`} className="text-sm font-medium text-berry underline-offset-4 hover:underline">{shop.name}</Link></li>)}</ul> : <p className="mt-2 text-sm text-muted">No shop submissions yet.</p>}</div>
          </div>
        ) : (
          <div className="mt-3 text-sm text-muted">
            {activity.threads === 0 && activity.replies === 0 && activity.karma === 0 ? "No activity yet. Save a shop, add a place, or join a discussion to start your coffee journey." : "No saved or added shops yet."} <Link href="/directory" className="font-semibold text-berry underline underline-offset-4">Explore the directory</Link>
          </div>
        )}
      </section>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block text-sm font-semibold text-espresso">{label}<input value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-cream bg-milk px-3 text-sm text-ink outline-none ring-roast/30 focus:ring-2" /></label>;
}

function Journey({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return <div><div className="flex items-center gap-1 text-roast">{icon}<span className="font-display text-2xl">{value}</span></div><p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</p></div>;
}

function isAllowedAvatarUrl(value: string) {
  try {
    const hostname = new URL(value).hostname;
    return hostname.endsWith(".supabase.co") || hostname === "lh3.googleusercontent.com";
  } catch {
    return false;
  }
}
