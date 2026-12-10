"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";

type Report = {
  id: string;
  target_type: "thread" | "reply" | "shop" | "profile";
  target_id: string;
  reason: string;
  details: string;
  status: "open" | "reviewing";
  created_at: string;
  target_href: string | null;
};

export function ModerationQueue({ initialReports }: { initialReports: Report[] }) {
  const [reports, setReports] = useState(initialReports);
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState("");

  async function update(id: string, status: "reviewing" | "resolved" | "dismissed") {
    setPendingId(id);
    setError("");
    try {
      const response = await fetch(`/api/forum/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error();
      setReports((current) => status === "reviewing" ? current.map((report) => report.id === id ? { ...report, status } : report) : current.filter((report) => report.id !== id));
    } catch {
      setError("Could not update this report. Try again.");
    } finally {
      setPendingId("");
    }
  }

  return (
    <div className="space-y-4">
      {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      {reports.length === 0 ? <p className="rounded-xl border border-dashed border-crema/60 bg-cream p-8 text-center text-sm text-muted">No open reports.</p> : null}
      {reports.map((report) => {
        const href = report.target_href;
        return (
          <article key={report.id} className="rounded-xl border border-cream bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-crema" /><span className="text-xs font-bold uppercase tracking-wider text-berry">{report.reason}</span></div>
              <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-roast">{report.status}</span>
            </div>
            <p className="mt-3 text-sm text-espresso">Reported {report.target_type} · {new Date(report.created_at).toLocaleString()}</p>
            <p className="mt-1 break-all text-xs text-muted">Target ID: {report.target_id}</p>
            {report.details ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-roast">{report.details}</p> : null}
            {href ? <Link href={href} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-berry underline underline-offset-4">Open target <ExternalLink className="h-3.5 w-3.5" /></Link> : null}
            <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-cream pt-3">
              {report.status === "open" ? <button type="button" disabled={pendingId === report.id} onClick={() => void update(report.id, "reviewing")} className="rounded-md border border-cream px-3 py-1.5 text-xs font-semibold text-espresso disabled:opacity-50">Mark reviewing</button> : null}
              <button type="button" disabled={pendingId === report.id} onClick={() => void update(report.id, "resolved")} className="rounded-md bg-espresso px-3 py-1.5 text-xs font-semibold text-crema disabled:opacity-50">Resolve</button>
              <button type="button" disabled={pendingId === report.id} onClick={() => void update(report.id, "dismissed")} className="rounded-md border border-cream px-3 py-1.5 text-xs font-semibold text-muted disabled:opacity-50">Dismiss</button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
