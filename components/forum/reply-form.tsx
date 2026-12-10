"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Send } from "lucide-react";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "@/components/forum/rich-text-editor";

function hasText(node: JSONContent | null): boolean {
  if (!node) return false;
  if (typeof node.text === "string" && node.text.trim()) return true;
  return node.content?.some((child) => hasText(child)) ?? false;
}

export function ReplyForm({ threadId, signedIn, locked }: { threadId: string; signedIn: boolean; locked: boolean }) {
  const router = useRouter();
  const [body, setBody] = useState<JSONContent | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/forum/threads/${threadId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body })
      });
      const result = await response.json();
      if (response.status === 401) {
        router.push("/auth/setup");
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Could not publish this reply.");
        return;
      }
      setBody(null);
      setEditorKey((key) => key + 1);
      router.refresh();
    } catch {
      setError("Could not reach the forum. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-xl border border-cream bg-white p-5">
      <h2 className="font-display text-xl text-espresso">Join the conversation</h2>
      {locked ? <p className="mt-2 text-sm text-muted">This discussion is locked.</p> : !signedIn ? (
        <p className="mt-2 text-sm text-muted"><Link href="/auth/setup" className="font-semibold text-berry underline underline-offset-4">Sign in with Google</Link> to reply.</p>
      ) : (
        <form onSubmit={submit} className="mt-3 space-y-3">
          <RichTextEditor key={editorKey} label="Add a thoughtful reply" onChange={setBody} />
          {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
          <div className="flex justify-end">
            <button disabled={pending || !hasText(body)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-espresso px-4 text-sm font-semibold text-crema disabled:opacity-50">
              <Send className="h-4 w-4" />{pending ? "Publishing…" : "Post reply"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
