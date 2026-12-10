"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { CoffeeCard, categoryMeta } from "@/components/encyclopedia/coffee-card";
import type { CoffeeCategory, CoffeeEntry } from "@/features/coffee/types";
import { cn } from "@/lib/utils";

const TABS: { value: "all" | CoffeeCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "species", label: "Species" },
  { value: "cultivar", label: "Cultivars" },
  { value: "beverage", label: "Beverages" },
];

export function CoffeeGrid({ coffeeData }: { coffeeData: CoffeeEntry[] }) {
  const [activeTab, setActiveTab] = useState<"all" | CoffeeCategory>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const base = activeTab === "all" ? coffeeData : coffeeData.filter((coffee) => coffee.category === activeTab);
    if (!query.trim()) return base;
    const q = query.toLowerCase();
    return base.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.flavor_notes.some((n) => n.toLowerCase().includes(q)) ||
        c.origin_short.toLowerCase().includes(q)
    );
  }, [activeTab, coffeeData, query]);

  // Determine what to show in the count footer
  const isShowingSections = activeTab === "all" && !query.trim();
  const shownCount = isShowingSections ? coffeeData.length : filtered.length;

  return (
    <div>
      {/* Tab bar + search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Tabs */}
        <div className="flex gap-1 rounded-lg border border-cream bg-cream p-1">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "relative rounded-md px-4 py-2 text-sm font-semibold transition-colors",
                activeTab === tab.value
                  ? "text-cream"
                  : "text-muted hover:text-espresso"
              )}
            >
              {tab.label}
              {activeTab === tab.value && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute inset-0 -z-10 rounded-md bg-espresso"
                  transition={{ duration: 0.22, ease: "easeInOut" }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search coffee…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 w-full rounded-lg border border-cream bg-cream pl-9 pr-3 text-sm text-espresso placeholder:text-muted focus:border-espresso focus:outline-none focus:ring-1 focus:ring-espresso/30"
          />
        </div>
      </div>

      {/* ── Sectioned "All" view ────────────────────────────────────────────── */}
      {isShowingSections && coffeeData.length > 0 && (
        <div className="mt-10 space-y-14">
          {(["species", "cultivar", "beverage"] as CoffeeCategory[]).map((cat) => {
            const { label, Icon } = categoryMeta[cat];
            const items = coffeeData.filter((coffee) => coffee.category === cat);
            return (
              <section key={cat}>
                {/* Section header */}
                <div className="mb-6 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-espresso text-crema">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-berry">
                      {cat}
                    </p>
                    <h2 className="font-display text-2xl text-espresso">{label}</h2>
                  </div>
                </div>

                {/* Cards */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((coffee, i) => (
                    <motion.div
                      key={coffee.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.3, ease: "easeOut" }}
                    >
                      <CoffeeCard coffee={coffee} />
                    </motion.div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {coffeeData.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-crema/60 bg-cream px-6 py-16 text-center">
          <p className="font-display text-3xl text-espresso">The encyclopedia is getting ready.</p>
          <p className="mt-2 text-sm text-muted">Coffee entries will appear here once the database seed is loaded.</p>
        </div>
      )}

      {/* ── Filtered flat grid ──────────────────────────────────────────────── */}
      {!isShowingSections && coffeeData.length > 0 && (
        <div className="mt-8">
          <AnimatePresence mode="wait">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-24 text-center"
              >
                <p className="font-display text-3xl text-espresso">No results</p>
                <p className="mt-2 text-sm text-muted">Try a different keyword or category.</p>
              </motion.div>
            ) : (
              <motion.div
                key={`${activeTab}-${query}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {filtered.map((coffee, i) => (
                  <motion.div
                    key={coffee.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.25, ease: "easeOut" }}
                  >
                    <CoffeeCard coffee={coffee} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Count footer */}
      <p className="mt-8 text-center text-xs text-muted">
        Showing {shownCount} of {coffeeData.length} entries
      </p>
    </div>
  );
}
