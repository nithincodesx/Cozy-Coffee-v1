"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, Clock, Users, CalendarPlus } from "lucide-react";
import { mockEvents, type BrewEvent } from "@/lib/forum-mock";
import { cn } from "@/lib/utils";

const TYPE_META: Record<BrewEvent["type"], { icon: string; label: string }> = {
  cupping: { icon: "🫖", label: "Virtual Cupping" },
  ama: { icon: "🎙️", label: "AMA" },
  "brew-along": { icon: "☕", label: "Brew-Along" },
  workshop: { icon: "📚", label: "Workshop" },
};

function useCountdown(target: Date) {
  const [diff, setDiff] = useState(Math.max(0, target.getTime() - Date.now()));
  useEffect(() => {
    const id = setInterval(() => setDiff(Math.max(0, target.getTime() - Date.now())), 1000);
    return () => clearInterval(id);
  }, [target]);
  const totalSeconds = Math.floor(diff / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return { h, m, s, isLive: diff === 0 };
}

function CountdownPill({ target }: { target: Date }) {
  const { h, m, s, isLive } = useCountdown(target);
  const pad = (n: number) => String(n).padStart(2, "0");
  if (isLive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
        LIVE NOW
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-0.5 text-[10px] font-bold text-crema">
      <Clock className="h-3 w-3" />
      {h > 0 ? `${pad(h)}:` : ""}{pad(m)}:{pad(s)}
    </span>
  );
}

function EventCard({ event, onRsvp }: { event: BrewEvent; onRsvp: (id: string) => void }) {
  const meta = TYPE_META[event.type];
  return (
    <motion.div layout className="rounded-xl border border-cream bg-milk p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="mt-0.5 text-xl leading-none">{meta.icon}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-espresso">{event.title}</p>
            <p className="text-[11px] text-muted">by {event.host}</p>
          </div>
        </div>
        <CountdownPill target={event.startsAt} />
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-muted line-clamp-2">{event.description}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1 text-[11px] text-muted">
          <Users className="h-3.5 w-3.5" />
          {event.attendees + (event.rsvp ? 1 : 0)} attending
        </span>
        <button
          onClick={() => onRsvp(event.id)}
          className={cn(
            "rounded-md px-3 py-1 text-xs font-bold transition-all",
            event.rsvp
              ? "bg-espresso text-crema"
              : "bg-crema text-espresso hover:bg-roast hover:text-cream"
          )}
        >
          {event.rsvp ? "✓ RSVP'd" : "RSVP"}
        </button>
      </div>
    </motion.div>
  );
}

function AddEventForm({ onAdd, onClose }: { onAdd: (e: Omit<BrewEvent, "id" | "isLive" | "rsvp" | "attendees">) => void; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [host, setHost] = useState("");
  const [desc, setDesc] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [type, setType] = useState<BrewEvent["type"]>("cupping");

  function handleSubmit() {
    if (!title || !dateStr) return;
    onAdd({ title, host: host || "You", description: desc, startsAt: new Date(dateStr), type });
    onClose();
  }

  const inputClass = "w-full rounded-lg border border-cream bg-milk px-3 py-2 text-sm text-espresso placeholder-muted outline-none focus:border-crema transition-colors";

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
      <div className="mt-3 rounded-xl border border-crema/30 bg-cream p-3.5 space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-crema">Schedule New Event</p>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event title" className={inputClass} />
        <input value={host} onChange={(e) => setHost(e.target.value)} placeholder="Host name" className={inputClass} />
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Short description" rows={2} className={`${inputClass} resize-none`} />
        <div className="grid grid-cols-2 gap-2">
          <input type="datetime-local" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className={inputClass} />
          <select value={type} onChange={(e) => setType(e.target.value as BrewEvent["type"])} className={inputClass}>
            <option value="cupping">🫖 Cupping</option>
            <option value="ama">🎙️ AMA</option>
            <option value="brew-along">☕ Brew-Along</option>
            <option value="workshop">📚 Workshop</option>
          </select>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="rounded px-3 py-1.5 text-xs font-semibold text-muted hover:text-espresso transition-colors">Cancel</button>
          <button disabled={!title || !dateStr} onClick={handleSubmit} className="rounded-md bg-crema px-4 py-1.5 text-xs font-bold text-espresso disabled:opacity-40 hover:bg-roast hover:text-cream transition-colors">
            Schedule
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function EventsWidget() {
  const [events, setEvents] = useState<BrewEvent[]>(mockEvents);
  const [showAddForm, setShowAddForm] = useState(false);

  function handleRsvp(id: string) {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, rsvp: !e.rsvp } : e)));
  }

  function handleAdd(data: Omit<BrewEvent, "id" | "isLive" | "rsvp" | "attendees">) {
    setEvents((prev) => [{ ...data, id: `ev-${Date.now()}`, isLive: false, rsvp: false, attendees: 1 }, ...prev]);
  }

  return (
    <div className="rounded-xl border border-cream bg-milk overflow-hidden">
      <div className="flex items-center justify-between border-b border-cream px-4 py-3">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-crema" />
          <p className="text-sm font-bold text-espresso">Brew Events</p>
        </div>
        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1 rounded-md border border-crema/30 px-2.5 py-1 text-[11px] font-bold text-crema hover:bg-crema hover:text-espresso transition-colors"
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
      <div className="p-3 space-y-2.5">
        <AnimatePresence>
          {showAddForm && <AddEventForm key="form" onAdd={handleAdd} onClose={() => setShowAddForm(false)} />}
        </AnimatePresence>
        <AnimatePresence>
          {events.map((ev) => <EventCard key={ev.id} event={ev} onRsvp={handleRsvp} />)}
        </AnimatePresence>
        {events.length === 0 && (
          <p className="py-6 text-center text-sm text-muted">No upcoming events. Schedule one!</p>
        )}
      </div>
    </div>
  );
}
