"use client";

import { useState } from "react";
import { Flag } from "lucide-react";

type TargetType = "thread" | "reply" | "shop" | "profile";

export function ReportButton({ targetType, targetId, signedIn }: { targetType: TargetType; targetId: string; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/forum/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, details })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not submit report.");
      setSubmitted(true);
      setOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not submit report.");
    } finally {
      setPending(false);
    }
  }

  if (!signedIn) return null;
  if (submitted) return <span className="text-xs text-muted">Report received</span>;

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-berry">
        <Flag className="h-3.5 w-3.5" />Report
      </button>
      {open ? (
        <form onSubmit={submit} className="mt-2 space-y-2 rounded-lg border border-cream bg-milk p-3">
          <label className="sr-only" htmlFor={`report-reason-${targetId}`}>Report reason</label>
          <select id={`report-reason-${targetId}`} value={reason} onChange={(event) => setReason(event.target.value)} className="h-9 w-full rounded-md border border-cream bg-white px-2 text-xs">
            <option value="spam">Spam</option>
            <option value="harassment">Harassment</option>
            <option value="misinformation">Misinformation</option>
            <option value="other">Other concern</option>
          </select>
          <label className="sr-only" htmlFor={`report-details-${targetId}`}>Additional details</label>
          <textarea id={`report-details-${targetId}`} value={details} onChange={(event) => setDetails(event.target.value)} maxLength={3000} rows={3} placeholder="Add context for moderators" className="w-full rounded-md border border-cream bg-white px-2 py-1.5 text-xs" />
          {error ? <p role="alert" className="text-xs text-red-700">{error}</p> : null}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded px-2 py-1 text-xs text-muted">Cancel</button>
            <button disabled={pending} className="rounded bg-espresso px-2.5 py-1 text-xs font-semibold text-crema disabled:opacity-50">{pending ? "Sending…" : "Send report"}</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
