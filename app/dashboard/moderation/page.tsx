import { redirect, notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { ModerationQueue } from "@/components/forum/moderation-queue";
import { getModerationReports } from "@/features/forum/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function ModerationPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="min-h-screen bg-milk"><SiteHeader /><section className="mx-auto max-w-4xl px-6 py-32 text-center">
        <h1 className="font-display text-3xl text-espresso">Moderation is unavailable</h1>
        <p className="mt-3 text-sm text-muted">Connect Supabase to load reports.</p>
      </section></main>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/setup");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["moderator", "admin"].includes(profile.role)) notFound();

  const reports = await getModerationReports(supabase);
  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <section className="mx-auto max-w-4xl px-6 pb-16 pt-28 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">Community care</p>
        <h1 className="mt-2 font-display text-4xl text-espresso">Moderation queue</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Review member reports and record the outcome for each one.</p>
        <div className="mt-7">
          <ModerationQueue initialReports={reports as Parameters<typeof ModerationQueue>[0]["initialReports"]} />
        </div>
      </section>
    </main>
  );
}
