import { Bookmark, MessageCircle, Star } from "lucide-react";
import type { ReactNode } from "react";
import { EngagementChart } from "@/components/dashboard/engagement-chart";
import { SiteHeader } from "@/components/layout/site-header";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-6 pb-14 pt-28 sm:px-8 lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">Member dashboard</p>
          <h1 className="mt-3 font-display text-5xl text-espresso">Your coffee map, conversations, and impact.</h1>
          <p className="mt-4 max-w-2xl text-muted">
            Demo metrics are shown until Google sign-in and Supabase engagement events are configured.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="grid gap-4">
            <DashboardMetric icon={<Bookmark className="h-5 w-5" />} label="Saved shops" value="48" />
            <DashboardMetric icon={<MessageCircle className="h-5 w-5" />} label="Forum replies" value="213" />
            <DashboardMetric icon={<Star className="h-5 w-5" />} label="Helpful reviews" value="92" />
          </div>
          <div className="rounded-lg border border-cream bg-cream p-5 shadow-soft">
            <h2 className="font-display text-3xl text-espresso">Engagement trend</h2>
            <p className="mt-2 text-sm text-muted">A weekly pulse of the member contribution footprint.</p>
            <EngagementChart />
          </div>
        </div>
      </section>
    </main>
  );
}

function DashboardMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-cream bg-cream p-5">
      <div className="grid h-11 w-11 place-items-center rounded-full bg-espresso text-crema">{icon}</div>
      <p className="mt-5 font-display text-4xl text-espresso">{value}</p>
      <p className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
    </div>
  );
}

