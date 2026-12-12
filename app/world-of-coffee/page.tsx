import { CoffeeGrid } from "@/components/encyclopedia/coffee-grid";
import { SiteHeader } from "@/components/layout/site-header";
import { Reveal } from "@/components/ui/reveal";
import { getCoffeeTypes } from "@/features/coffee/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "World of Coffee — Cozy Coffee",
  description:
    "A comprehensive encyclopedia of every major coffee species, cultivar, and café beverage — with flavor profiles, origin histories, and exact preparation methods.",
};

export default async function WorldOfCoffeePage() {
  let coffeeData: Awaited<ReturnType<typeof getCoffeeTypes>> = [];
  let hasLoadError = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      coffeeData = await getCoffeeTypes(supabase);
    } catch (error) {
      console.error("Error fetching coffee types from Supabase:", error);
      hasLoadError = true;
    }
  }

  const speciesCount = coffeeData.filter((c) => c.category === "species").length;
  const cultivarCount = coffeeData.filter((c) => c.category === "cultivar").length;
  const beverageCount = coffeeData.filter((c) => c.category === "beverage").length;

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-28 sm:px-8 lg:px-10">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">
            World of coffee
          </p>
          <h1 className="mt-3 font-display text-5xl text-espresso lg:text-6xl">
            Every cup has a story.
          </h1>
          <p className="mt-4 max-w-2xl text-muted">
            A growing reference for coffee species, cultivars, and café beverages — their
            character, origin histories, and the methods that bring them to life. Click any entry
            to explore.
          </p>
        </Reveal>

        {/* Stats strip */}
        <Reveal>
          <div className="mt-8 flex flex-wrap gap-4">
            {[
              { value: speciesCount, label: "Botanical Species" },
              { value: cultivarCount, label: "Famous Cultivars" },
              { value: beverageCount, label: "Café Beverages" },
              { value: coffeeData.length, label: "Total Entries" },
            ].map(({ value, label }) => (
              <div
                key={label}
                className="flex flex-col rounded-lg border border-cream bg-cream px-5 py-3"
              >
                <span className="font-display text-3xl text-espresso">{value}</span>
                <span className="mt-0.5 text-xs font-semibold uppercase tracking-widest text-muted">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Divider */}
      <div className="border-t border-cream" />

      {/* Grid */}
      <section className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:px-10">
        {hasLoadError || !isSupabaseConfigured() ? (
          <div className="mb-6 rounded-lg border border-cream bg-cream p-5 text-sm text-muted">
            {hasLoadError
              ? "The encyclopedia could not load right now. Please try again in a moment."
              : "Connect Supabase and load the coffee type seed to explore the encyclopedia."}
          </div>
        ) : null}
        <CoffeeGrid coffeeData={coffeeData} />
      </section>
    </main>
  );
}
