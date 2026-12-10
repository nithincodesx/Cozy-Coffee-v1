"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Send } from "lucide-react";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "@/components/forum/rich-text-editor";

type Category = { id: string; name: string };

function hasText(node: JSONContent | null): boolean {
  if (!node) return false;
  if (typeof node.text === "string" && node.text.trim()) return true;
  return node.content?.some((child) => hasText(child)) ?? false;
}

export function CreateThreadForm({ categories, signedIn }: { categories: Category[]; signedIn: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState<JSONContent | null>(null);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/forum/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, categoryId, body })
      });
      const result = await response.json();
      if (response.status === 401) {
        router.push("/auth/setup");
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Could not create this discussion.");
        return;
      }
      router.push(`/forum/${result.thread.id}`);
      router.refresh();
    } catch {
      setError("Could not reach the forum. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-xl border border-cream bg-milk p-5 shadow-sm">
      <h2 className="font-display text-2xl text-espresso">Start a discussion</h2>
      {!signedIn ? (
        <p className="mt-2 text-sm text-muted">
          <Link className="font-semibold text-berry underline underline-offset-4" href="/auth/setup">Sign in with Google</Link> to start a discussion.
        </p>
      ) : categories.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Discussion channels are not available yet.</p>
      ) : (
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <label className="sr-only" htmlFor="forum-title">Discussion title</label>
          <input
            id="forum-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            minLength={8}
            maxLength={140}
            required
            placeholder="Give your discussion a clear title"
            className="h-11 w-full rounded-lg border border-cream bg-white px-3 text-sm text-espresso outline-none focus:border-crema"
          />
          <label className="sr-only" htmlFor="forum-category">Discussion channel</label>
          <select
            id="forum-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            required
            className="h-11 w-full rounded-lg border border-cream bg-white px-3 text-sm text-espresso outline-none focus:border-crema"
          >
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <RichTextEditor label="Share the details with the community" onChange={setBody} />
          {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
          <div className="flex justify-end">
            <button disabled={pending || title.trim().length < 8 || !hasText(body)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-espresso px-4 text-sm font-semibold text-crema disabled:opacity-50">
              <Send className="h-4 w-4" />{pending ? "Publishing…" : "Publish discussion"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
