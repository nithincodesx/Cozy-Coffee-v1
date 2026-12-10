import { SiteHeader } from "@/components/layout/site-header";
import { AddShopForm } from "@/components/directory/add-shop-form";
import { MapPin, ShieldCheck, Coffee } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add a Coffee Shop | Cozy Coffee",
  description:
    "Submit a coffee shop to the Cozy Coffee directory. Share the name, location, image, and details with the community.",
};

const steps = [
  {
    icon: <Coffee className="h-5 w-5" />,
    title: "Shop Details",
    desc: "Name, address & image",
  },
  {
    icon: <MapPin className="h-5 w-5" />,
    title: "Pin Location",
    desc: "Latitude & longitude",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Review",
    desc: "We verify before publishing",
  },
];

export default function AddShopPage() {
  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />

      {/* ── Header band ── */}
      <section className="border-b border-cream bg-cream">
        <div className="mx-auto max-w-3xl px-6 pb-10 pt-24 sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-berry">
            Community Directory
          </p>
          <h1 className="mt-2 font-display text-4xl text-espresso sm:text-5xl">
            Add a Coffee Shop
          </h1>
          <p className="mt-3 text-base leading-7 text-muted">
            Know a great spot? Share it with the Cozy community. Submissions are
            reviewed and appear in the directory as community submissions until verified.
          </p>

          {/* Steps pill row */}
          <div className="mt-6 flex flex-wrap gap-3">
            {steps.map((step, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 rounded-full border border-cream bg-milk px-4 py-2 shadow-sm"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-crema">
                  {step.icon}
                </span>
                <div>
                  <p className="text-xs font-semibold text-espresso">
                    {step.title}
                  </p>
                  <p className="text-[11px] text-muted">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Form card ── */}
      <section className="mx-auto max-w-3xl px-6 py-12 sm:px-8">
        <div className="rounded-2xl border border-cream bg-milk p-6 shadow-sm sm:p-8">
          <AddShopForm />
        </div>

        {/* Fine print */}
        <p className="mt-4 text-center text-xs text-muted">
          By submitting you confirm this is a real place and agree to our
          community guidelines. Fields marked <span className="text-berry">*</span> are required.
        </p>
      </section>
    </main>
  );
}
