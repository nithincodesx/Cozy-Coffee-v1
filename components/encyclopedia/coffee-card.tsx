"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Leaf, Coffee, Sprout } from "lucide-react";
import Image from "next/image";
import type { CoffeeEntry, CaffeineLevel, AcidityLevel } from "@/features/coffee/types";
import { cn } from "@/lib/utils";

// ─── helpers ────────────────────────────────────────────────────────────────

const caffeineBars: Record<CaffeineLevel, number> = {
  low: 1,
  medium: 2,
  high: 3,
  "very-high": 4,
};

const acidityBars: Record<AcidityLevel, number> = {
  low: 1,
  medium: 2,
  high: 3,
  "very-high": 4,
};

function CaffeineIndicator({ level }: { level: CaffeineLevel }) {
  const count = caffeineBars[level];
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 w-5 rounded-full transition-colors",
            i < count ? "bg-crema" : "bg-cream"
          )}
        />
      ))}
      <span className="ml-1 text-[10px] font-semibold uppercase tracking-widest text-muted">
        {level.replace("-", " ")}
      </span>
    </div>
  );
}

function AcidityIndicator({ level }: { level: AcidityLevel }) {
  const count = acidityBars[level];
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 w-5 rounded-full transition-colors",
            i < count ? "bg-berry/70" : "bg-cream"
          )}
        />
      ))}
      <span className="ml-1 text-[10px] font-semibold uppercase tracking-widest text-muted">
        {level.replace("-", " ")}
      </span>
    </div>
  );
}

// ─── Detail Modal ─────────────────────────────────────────────────────────────

function CoffeeModal({
  coffee,
  onClose,
}: {
  coffee: CoffeeEntry;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/60 backdrop-blur-sm sm:items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          key="modal"
          className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-milk sm:rounded-2xl"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Hero image */}
          <div className="relative aspect-[16/7] bg-[#eadfd2]">
            {coffee.image_url && (
              <Image
                src={coffee.image_url}
                alt={coffee.name}
                fill
                sizes="(max-width: 672px) 100vw, 672px"
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/20 to-transparent" />
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-espresso/70 text-cream backdrop-blur-sm transition-colors hover:bg-espresso"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
            {/* Name overlay */}
            <div className="absolute bottom-0 left-0 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-crema">
                {coffee.brewing_method}
              </p>
              <h2 className="mt-1 font-display text-3xl text-cream">{coffee.name}</h2>
              <p className="mt-1 text-sm text-cream/80">{coffee.origin_short}</p>
            </div>
          </div>

          {/* Body */}
          <div className="p-6">
            {/* Flavor notes */}
            <div className="flex flex-wrap gap-2">
              {coffee.flavor_notes.map((note) => (
                <span
                  key={note}
                  className="rounded-full border border-[#dfd0be] bg-cream px-3 py-1 text-xs font-semibold text-roast"
                >
                  {note}
                </span>
              ))}
            </div>

            {/* Indicators */}
            <div className="mt-4 grid gap-2 rounded-lg border border-cream bg-cream p-4 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted">
                  Caffeine
                </p>
                <CaffeineIndicator level={coffee.caffeine_level} />
              </div>
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted">
                  Acidity
                </p>
                <AcidityIndicator level={coffee.acidity} />
              </div>
            </div>

            {/* Origin */}
            <div className="mt-5">
              <h3 className="font-display text-xl text-espresso">Origin & History</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{coffee.origin}</p>
            </div>

            {/* Preparation */}
            <div className="mt-5">
              <h3 className="font-display text-xl text-espresso">Preparation</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{coffee.preparation}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

function CoffeeCard({ coffee }: { coffee: CoffeeEntry }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        className="group w-full text-left overflow-hidden rounded-xl border border-cream bg-cream shadow-soft transition-shadow hover:shadow-[0_24px_60px_rgb(34_23_19_/_0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crema"
        whileHover={{ y: -4 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        aria-label={`View details for ${coffee.name}`}
      >
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-[#eadfd2]">
          {coffee.image_url && (
            <Image
              src={coffee.image_url}
              alt={coffee.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/50 via-transparent to-transparent" />

          {/* Origin badge */}
          <div className="absolute bottom-3 left-3 rounded-full bg-espresso/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-crema backdrop-blur-sm">
            {coffee.origin_short}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-berry">
            {coffee.brewing_method}
          </p>
          <h3 className="mt-1.5 font-display text-2xl text-espresso">{coffee.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{coffee.description}</p>

          {/* Flavor chips — first 3 */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {coffee.flavor_notes.slice(0, 3).map((note) => (
              <span
                key={note}
                className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-semibold text-roast"
              >
                {note}
              </span>
            ))}
          </div>

          {/* Divider + indicators */}
          <div className="mt-4 border-t border-cream pt-3">
            <div className="grid gap-2">
              <CaffeineIndicator level={coffee.caffeine_level} />
              <AcidityIndicator level={coffee.acidity} />
            </div>
          </div>
        </div>
      </motion.button>

      {open && <CoffeeModal coffee={coffee} onClose={() => setOpen(false)} />}
    </>
  );
}

// ─── Category icon meta ────────────────────────────────────────────────────

export const categoryMeta = {
  species: { label: "Botanical Species", Icon: Leaf },
  cultivar: { label: "Famous Cultivars", Icon: Sprout },
  beverage: { label: "Café Beverages", Icon: Coffee },
} as const;

export { CoffeeCard, CoffeeModal, CaffeineIndicator, AcidityIndicator };
