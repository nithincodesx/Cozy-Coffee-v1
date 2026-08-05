"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coffee, Star, Zap, ChevronRight } from "lucide-react";
import { mockKarma, type KarmaProfile } from "@/lib/forum-mock";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function KarmaWidget() {
  const [profile] = useState<KarmaProfile>(mockKarma);
  const [animatedXp, setAnimatedXp] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setAnimatedXp(profile.xp), 200);
    return () => clearTimeout(timeout);
  }, [profile.xp]);

  const pct = Math.min((animatedXp / profile.xpNext) * 100, 100);
  const earnedBadges = profile.badges.filter((b) => b.earned);
  const upcomingBadges = profile.badges.filter((b) => !b.earned);

  return (
    <div className="rounded-xl border border-cream bg-milk overflow-hidden">
      {/* Header stripe — stays espresso background in both modes */}
      <div className="px-4 py-3 bg-espresso">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-crema text-espresso text-sm font-bold">
            {profile.avatar}
          </div>
          <div>
            <p className="font-semibold text-milk">{profile.username}</p>
            <p className="text-xs font-semibold text-crema">{profile.level}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-lg font-bold text-crema">{profile.xp.toLocaleString()}</p>
            <p className="text-[10px] text-milk/60">caffeine credits</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* XP Bar */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Progress to next rank</span>
            <span className="text-[10px] text-muted">{profile.xpNext - profile.xp} CC to go</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-cream">
            <motion.div
              className="h-full rounded-full bg-crema"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </div>
          <p className="mt-1 text-right text-[10px] text-muted">{profile.xp} / {profile.xpNext}</p>
        </div>

        {/* Weekly bean streak */}
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted">☕ Weekly Brew Streak</p>
          <div className="flex gap-1.5">
            {DAYS.map((day, i) => {
              const active = profile.weeklyBeans[i];
              const isToday = i === (new Date().getDay() + 6) % 7;
              return (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                    className={[
                      "flex h-7 w-full items-center justify-center rounded-md text-sm transition-colors",
                      active ? "bg-crema text-espresso" : "bg-cream text-muted",
                      isToday ? "ring-2 ring-crema ring-offset-1" : "",
                    ].join(" ")}
                  >
                    {active ? "☕" : "·"}
                  </motion.div>
                  <span className={`text-[9px] font-semibold ${isToday ? "text-crema" : "text-muted"}`}>{day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Earned badges */}
        {earnedBadges.length > 0 && (
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Earned Flair</p>
            <div className="flex flex-wrap gap-2">
              {earnedBadges.map((b) => (
                <motion.div
                  key={b.id}
                  whileHover={{ scale: 1.08 }}
                  title={b.label}
                  className="flex items-center gap-1.5 rounded-full border border-crema/30 bg-cream px-2.5 py-1 text-xs font-semibold text-espresso"
                >
                  <span>{b.icon}</span>
                  <span className="text-[11px]">{b.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming badges */}
        {upcomingBadges.length > 0 && (
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Next Achievements</p>
            <div className="space-y-1.5">
              {upcomingBadges.slice(0, 2).map((b) => (
                <div key={b.id} className="flex items-center gap-2 rounded-lg bg-cream px-3 py-2 opacity-60">
                  <span className="grayscale">{b.icon}</span>
                  <span className="text-xs font-semibold text-muted">{b.label}</span>
                  <ChevronRight className="ml-auto h-3 w-3 text-muted" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* How to earn */}
        <div className="rounded-lg border border-crema/20 bg-cream p-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-crema">How to earn Caffeine Credits</p>
          <ul className="mt-2 space-y-1 text-[11px] text-muted">
            <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-crema" /> +10 CC per post upvote received</li>
            <li className="flex items-center gap-2"><Star className="h-3 w-3 text-crema" /> +25 CC for sharing a brew recipe</li>
            <li className="flex items-center gap-2"><Coffee className="h-3 w-3 text-crema" /> +5 CC per day you post or reply</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
