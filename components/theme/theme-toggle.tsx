"use client";

import { useTheme } from "@/components/theme/theme-provider";
import { motion, AnimatePresence } from "framer-motion";

// ── Lofi pixel-art inspired icons ──────────────────────────────────────────
function SunIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* center circle */}
      <circle cx="8" cy="8" r="3" fill="currentColor" />
      {/* rays — pixel-blocky style */}
      <rect x="7" y="0" width="2" height="3" rx="1" fill="currentColor" />
      <rect x="7" y="13" width="2" height="3" rx="1" fill="currentColor" />
      <rect x="0" y="7" width="3" height="2" rx="1" fill="currentColor" />
      <rect x="13" y="7" width="3" height="2" rx="1" fill="currentColor" />
      <rect x="2" y="2" width="2" height="2" rx="0.5" fill="currentColor" />
      <rect x="12" y="2" width="2" height="2" rx="0.5" fill="currentColor" />
      <rect x="2" y="12" width="2" height="2" rx="0.5" fill="currentColor" />
      <rect x="12" y="12" width="2" height="2" rx="0.5" fill="currentColor" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* crescent — pixel style */}
      <path
        d="M13 8.5A5.5 5.5 0 0 1 7.5 14 5.5 5.5 0 0 1 2 8.5 5.5 5.5 0 0 1 7.5 3c-.4 1-.6 2-.6 3A5.5 5.5 0 0 0 13 8.5Z"
        fill="currentColor"
      />
      {/* tiny pixel stars */}
      <rect x="12" y="2" width="1.5" height="1.5" rx="0.3" fill="currentColor" opacity="0.7" />
      <rect x="14" y="5" width="1.5" height="1.5" rx="0.3" fill="currentColor" opacity="0.5" />
      <rect x="10" y="0.5" width="1" height="1" rx="0.2" fill="currentColor" opacity="0.6" />
    </svg>
  );
}

// ─── Toggle ────────────────────────────────────────────────────────────────────

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      id="theme-toggle"
      className={[
        "relative flex h-8 w-16 shrink-0 items-center rounded-sm border px-1 transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crema focus-visible:ring-offset-2",
        isDark
          ? "border-cream/30 bg-milk"
          : "border-cream bg-cream",
      ].join(" ")}
    >
      {/* Track label — left: sun, right: moon */}
      <span
        className={[
          "pointer-events-none absolute left-2 text-[9px] font-bold uppercase tracking-widest transition-opacity",
          isDark ? "opacity-30" : "text-crema opacity-80",
        ].join(" ")}
      >
        <SunIcon />
      </span>
      <span
        className={[
          "pointer-events-none absolute right-2 text-[9px] font-bold uppercase tracking-widest transition-opacity",
          isDark ? "text-crema opacity-80" : "opacity-30",
        ].join(" ")}
      >
        <MoonIcon />
      </span>

      {/* Sliding thumb */}
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
        className={[
          "relative z-10 grid h-6 w-6 place-items-center rounded-sm text-[10px]",
          isDark
            ? "ml-auto bg-crema text-milk"
            : "mr-auto bg-espresso text-crema",
        ].join(" ")}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.5, opacity: 0, rotate: 20 }}
            transition={{ duration: 0.18 }}
          >
            {isDark ? <MoonIcon /> : <SunIcon />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}
