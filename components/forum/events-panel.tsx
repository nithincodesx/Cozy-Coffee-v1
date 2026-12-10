"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarDays, MapPin, Radio, Users } from "lucide-react";

type EventRow = {
  id: string;
  title: string;
  description: string;
  event_type: "cupping" | "ama" | "brew-along" | "workshop";
  starts_at: string;
  location: string | null;
  is_online: boolean;
  creator_name: string;
  attendee_count: number;
  is_rsvped: boolean;
};

const eventLabels: Record<EventRow["event_type"], string> = {
  cupping: "Virtual cupping",
  ama: "AMA",
  "brew-along": "Brew-along",
  workshop: "Workshop",
};

export function EventsPanel({ events, signedIn }: { events: EventRow[]; signedIn: boolean }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [pendingEventId, setPendingEventId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventType, setEventType] = useState<EventRow["event_type"]>("cupping");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [isOnline, setIsOnline] = useState(true);

  async function toggleRsvp(event: EventRow) {
    if (!signedIn) {
      router.push("/auth/setup");
      return;
    }
    setPendingEventId(event.id);
    setError("");
    try {
      const response = await fetch(`/api/forum/events/${event.id}/rsvp`, { method: event.is_rsvped ? "DELETE" : "POST" });
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      setError("Could not update your RSVP. Try again.");
    } finally {
      setPendingEventId("");
    }
  }

  async function createEvent(formEvent: React.FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/forum/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, eventType, startsAt: new Date(startsAt).toISOString(), location, isOnline })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not create the event.");
      setTitle("");
      setDescription("");
      setStartsAt("");
      setLocation("");
      setShowForm(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create the event.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-xl border border-cream bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2"><Radio className="h-4 w-4 text-crema" /><h2 className="font-display text-xl text-espresso">Brew Events</h2></div>
        {signedIn ? <button type="button" onClick={() => setShowForm((value) => !value)} className="text-xs font-semibold text-berry underline underline-offset-4">{showForm ? "Close" : "Schedule"}</button> : null}
      </div>

      {showForm ? (
        <form onSubmit={createEvent} className="mt-4 space-y-3 border-b border-cream pb-4">
          <label className="sr-only" htmlFor="event-title">Event title</label>
          <input id="event-title" required minLength={4} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Event title" className="h-10 w-full rounded-md border border-cream px-3 text-sm" />
          <label className="sr-only" htmlFor="event-description">Event description</label>
          <textarea id="event-description" maxLength={3000} rows={2} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What will people brew or learn?" className="w-full rounded-md border border-cream px-3 py-2 text-sm" />
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="sr-only" htmlFor="event-date">Start date and time</label>
            <input id="event-date" type="datetime-local" required min={new Date().toISOString().slice(0, 16)} value={startsAt} onChange={(event) => setStartsAt(event.target.value)} className="h-10 min-w-0 rounded-md border border-cream px-2 text-xs" />
            <label className="sr-only" htmlFor="event-type">Event type</label>
            <select id="event-type" value={eventType} onChange={(event) => setEventType(event.target.value as EventRow["event_type"])} className="h-10 rounded-md border border-cream px-2 text-sm">
              {Object.entries(eventLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <label className="sr-only" htmlFor="event-location">Event location</label>
          <input id="event-location" maxLength={240} value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Location or meeting link label" className="h-10 w-full rounded-md border border-cream px-3 text-sm" />
          <label className="inline-flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={isOnline} onChange={(event) => setIsOnline(event.target.checked)} />Online event</label>
          {error ? <p role="alert" className="text-xs text-red-700">{error}</p> : null}
          <button disabled={pending || !startsAt} className="h-9 rounded-md bg-espresso px-3 text-xs font-bold text-crema disabled:opacity-50">{pending ? "Saving…" : "Create event"}</button>
        </form>
      ) : null}

      {events.length === 0 ? <p className="mt-4 text-sm text-muted">No upcoming events yet.</p> : (
        <div className="mt-4 space-y-3">
          {events.map((event) => (
            <article key={event.id} className="rounded-lg border border-cream bg-milk p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><p className="truncate text-sm font-semibold text-espresso">{event.title}</p><p className="mt-0.5 text-[11px] text-muted">{eventLabels[event.event_type]} · by {event.creator_name}</p></div>
              </div>
              {event.description ? <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{event.description}</p> : null}
              <p className="mt-2 flex items-center gap-1 text-[11px] text-muted"><CalendarDays className="h-3.5 w-3.5" />{new Date(event.starts_at).toLocaleString()}</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-muted"><MapPin className="h-3.5 w-3.5" />{event.is_online ? "Online" : event.location || "Location to be announced"}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-muted"><Users className="h-3.5 w-3.5" />{event.attendee_count} attending</span>
                {signedIn ? (
                  <button type="button" disabled={pendingEventId === event.id} onClick={() => void toggleRsvp(event)} className="rounded-md bg-espresso px-3 py-1 text-xs font-bold text-crema disabled:opacity-50">{pendingEventId === event.id ? "Saving…" : event.is_rsvped ? "Cancel RSVP" : "RSVP"}</button>
                ) : <Link href="/auth/setup" className="text-xs font-semibold text-berry underline underline-offset-4">Sign in to RSVP</Link>}
              </div>
            </article>
          ))}
        </div>
      )}
      {error && !showForm ? <p role="alert" className="mt-3 text-xs text-red-700">{error}</p> : null}
    </section>
  );
}
