"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, X, Flag, Pin, Lock, Tag, Trash2, CheckCircle, AlertTriangle
} from "lucide-react";
import { mockReported, flairOptions, type ReportedItem } from "@/lib/forum-mock";
import { cn } from "@/lib/utils";

type ModTab = "reported" | "pinlock" | "flair";

interface PinLockState {
  [threadId: string]: { pinned: boolean; locked: boolean };
}

interface ModToolkitProps {
  threadId?: string;
  threadTitle?: string;
}

export function ModToolkit({ threadId, threadTitle }: ModToolkitProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ModTab>("reported");
  const [reported, setReported] = useState<ReportedItem[]>(mockReported);
  const [pinLock, setPinLock] = useState<PinLockState>({});
  const [flair, setFlair] = useState<string>("");
  const [flairApplied, setFlairApplied] = useState(false);

  const activeThread = threadId ?? "thread-flat-vs-cortado";
  const activeState = pinLock[activeThread] ?? { pinned: false, locked: false };

  function dismiss(id: string) {
    setReported((prev) => prev.map((r) => (r.id === id ? { ...r, dismissed: true } : r)));
  }

  function remove(id: string) {
    setReported((prev) => prev.filter((r) => r.id !== id));
  }

  function togglePin() {
    setPinLock((prev) => ({
      ...prev,
      [activeThread]: { ...activeState, pinned: !activeState.pinned },
    }));
  }

  function toggleLock() {
    setPinLock((prev) => ({
      ...prev,
      [activeThread]: { ...activeState, locked: !activeState.locked },
    }));
  }

  function applyFlair() {
    if (flair) setFlairApplied(true);
  }

  const unresolvedCount = reported.filter((r) => !r.dismissed).length;

  const tabs: { id: ModTab; label: string; icon: React.ReactNode }[] = [
    { id: "reported", label: "Reported", icon: <Flag className="h-3.5 w-3.5" /> },
    { id: "pinlock", label: "Pin / Lock", icon: <Pin className="h-3.5 w-3.5" /> },
    { id: "flair", label: "Flair", icon: <Tag className="h-3.5 w-3.5" /> },
  ];

  return (
    <>
      {/* Floating trigger button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-espresso px-4 py-3 text-sm font-bold text-crema shadow-xl hover:bg-roast transition-colors"
      >
        <Shield className="h-4 w-4" />
        Mod Tools
        {unresolvedCount > 0 && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {unresolvedCount}
          </span>
        )}
      </motion.button>

      {/* Drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/40"
            />

            {/* Slide-up drawer */}
            <motion.div
              key="drawer"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 400, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-xl rounded-t-2xl bg-milk shadow-2xl"
            >
              {/* Handle */}
              <div className="mx-auto mt-2 h-1 w-12 rounded-full bg-cream" />

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-cream">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-crema" />
                  <h2 className="font-display text-lg text-espresso">Moderation Toolkit</h2>
                </div>
                <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-cream">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Context bar */}
              {threadTitle && (
                <div className="border-b border-cream bg-cream/40 px-5 py-2">
                  <p className="text-xs text-muted">
                    <span className="font-semibold text-espresso">Thread:</span> {threadTitle}
                  </p>
                </div>
              )}

              {/* Tab bar */}
              <div className="flex gap-1 border-b border-cream px-5 pt-3 pb-0">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "relative flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors",
                      tab === t.id ? "text-crema" : "text-muted hover:text-espresso"
                    )}
                  >
                    {t.icon} {t.label}
                    {t.id === "reported" && unresolvedCount > 0 && (
                      <span className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                        {unresolvedCount}
                      </span>
                    )}
                    {tab === t.id && (
                      <motion.div layoutId="mod-tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-crema rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div className="max-h-72 overflow-y-auto p-5">
                <AnimatePresence mode="wait">
                  {tab === "reported" && (
                    <motion.div key="reported" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                      {reported.length === 0 && (
                        <div className="flex flex-col items-center gap-2 py-8 text-muted">
                          <CheckCircle className="h-8 w-8 text-green-400" />
                          <p className="text-sm font-semibold">All clear — no reports</p>
                        </div>
                      )}
                      {reported.map((r) => (
                        <motion.div
                          key={r.id}
                          layout
                          className={cn(
                            "rounded-xl border p-3.5 transition-opacity",
                            r.dismissed ? "border-green-200 bg-green-50 opacity-50" : "border-cream bg-milk"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                                <AlertTriangle className="inline h-3 w-3 mr-1" />{r.reason}
                              </p>
                              <p className="mt-1 text-xs font-semibold text-espresso">@{r.author} · {r.type}</p>
                              <p className="mt-1 text-xs italic text-muted line-clamp-2">&quot;{r.excerpt}&quot;</p>
                            </div>
                            {r.dismissed && <span className="shrink-0 text-xs font-semibold text-green-600">Dismissed</span>}
                          </div>
                          {!r.dismissed && (
                            <div className="mt-3 flex gap-2">
                              <button onClick={() => dismiss(r.id)} className="flex-1 rounded-md border border-green-200 py-1.5 text-xs font-semibold text-green-600 hover:bg-green-50">
                                ✓ Dismiss
                              </button>
                              <button onClick={() => remove(r.id)} className="flex-1 rounded-md border border-red-200 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50">
                                <Trash2 className="inline h-3.5 w-3.5 mr-1" />Delete
                              </button>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {tab === "pinlock" && (
                    <motion.div key="pinlock" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                      {/* Pin */}
                      <div className="flex items-center justify-between rounded-xl border border-cream bg-milk p-4">
                        <div className="flex items-center gap-2">
                          <Pin className="h-4 w-4 text-crema" />
                          <div>
                            <p className="text-sm font-semibold text-espresso">Pin Thread</p>
                            <p className="text-xs text-muted">Keeps this thread at the top of the feed</p>
                          </div>
                        </div>
                        <button
                          onClick={togglePin}
                          className={cn(
                            "relative h-6 w-11 rounded-full transition-colors",
                            activeState.pinned ? "bg-crema" : "bg-cream"
                          )}
                        >
                          <motion.span
                            animate={{ x: activeState.pinned ? 20 : 2 }}
                            transition={{ type: "spring", stiffness: 500, damping: 35 }}
                            className="absolute top-0.5 block h-5 w-5 rounded-full bg-white shadow-sm"
                          />
                        </button>
                      </div>

                      {/* Lock */}
                      <div className="flex items-center justify-between rounded-xl border border-cream bg-milk p-4">
                        <div className="flex items-center gap-2">
                          <Lock className="h-4 w-4 text-muted" />
                          <div>
                            <p className="text-sm font-semibold text-espresso">Lock Comments</p>
                            <p className="text-xs text-muted">Prevents new replies to this thread</p>
                          </div>
                        </div>
                        <button
                          onClick={toggleLock}
                          className={cn(
                            "relative h-6 w-11 rounded-full transition-colors",
                            activeState.locked ? "bg-espresso" : "bg-cream"
                          )}
                        >
                          <motion.span
                            animate={{ x: activeState.locked ? 20 : 2 }}
                            transition={{ type: "spring", stiffness: 500, damping: 35 }}
                            className="absolute top-0.5 block h-5 w-5 rounded-full bg-white shadow-sm"
                          />
                        </button>
                      </div>

                      {(activeState.pinned || activeState.locked) && (
                        <div className="rounded-lg bg-cream border border-crema/20 px-3 py-2 text-xs text-crema font-semibold">
                          {activeState.pinned && "📌 Thread is pinned  "}
                          {activeState.locked && "🔒 Comments locked"}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {tab === "flair" && (
                    <motion.div key="flair" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                      <p className="text-xs text-muted">Assign a flair label to this thread:</p>
                      <div className="flex flex-wrap gap-2">
                        {flairOptions.map((f) => (
                          <button
                            key={f}
                            onClick={() => { setFlair(f); setFlairApplied(false); }}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                              flair === f
                                ? "border-crema bg-crema text-espresso"
                                : "border-cream bg-milk text-muted hover:border-crema hover:text-crema"
                            )}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                      <button
                        disabled={!flair || flairApplied}
                        onClick={applyFlair}
                        className="w-full rounded-md bg-crema py-2 text-sm font-bold text-espresso disabled:opacity-40 hover:bg-roast hover:text-cream transition-colors"
                      >
                        {flairApplied ? "✓ Flair Applied" : "Apply Flair"}
                      </button>
                      {flairApplied && (
                        <p className="text-center text-xs text-green-600 font-semibold">&quot;{flair}&quot; applied to thread</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
