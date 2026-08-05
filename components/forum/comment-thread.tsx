"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, MessageCircle, ThumbsUp, Reply, Shield, Coffee } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Comment, BadgeRole } from "@/lib/forum-mock";

// ─── Role Badge ───────────────────────────────────────────────────────────────
const roleMeta: Record<BadgeRole, { label: string; bg: string; text: string }> = {
  OP: { label: "OP", bg: "bg-crema", text: "text-espresso" },
  Barista: { label: "Barista ☕", bg: "bg-espresso", text: "text-crema" },
  Mod: { label: "Mod 🛡️", bg: "bg-sage", text: "text-milk" },
  Member: { label: "", bg: "", text: "" },
};

function RoleBadge({ role }: { role: BadgeRole }) {
  const meta = roleMeta[role];
  if (!meta.label) return null;
  return (
    <span className={cn("inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10px] font-bold tracking-wide", meta.bg, meta.text)}>
      {meta.label}
    </span>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ initials, role }: { initials: string; role: BadgeRole }) {
  const isOp = role === "OP";
  const isBarista = role === "Barista";
  return (
    <div className={cn(
      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
      isOp ? "bg-crema text-espresso" :
      isBarista ? "bg-espresso text-crema" :
      "bg-cream text-roast"
    )}>
      {initials}
    </div>
  );
}

// ─── Inline Reply Box ─────────────────────────────────────────────────────────
function InlineReplyBox({
  onSubmit,
  onCancel,
}: {
  onSubmit: (body: string) => void;
  onCancel: () => void;
}) {
  const [val, setVal] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.18 }}
      className="mt-3 overflow-hidden"
    >
      <div className="rounded-lg border border-cream bg-milk p-3">
        <textarea
          ref={ref}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Write a reply…"
          rows={3}
          className="w-full resize-none bg-transparent text-sm text-espresso placeholder-muted/60 outline-none"
        />
        <div className="mt-2 flex items-center justify-end gap-2">
          <button onClick={onCancel} className="rounded px-3 py-1 text-xs font-semibold text-muted hover:text-espresso">
            Cancel
          </button>
          <button
            disabled={!val.trim()}
            onClick={() => { if (val.trim()) { onSubmit(val.trim()); setVal(""); } }}
            className="rounded-md bg-crema px-3 py-1.5 text-xs font-bold text-espresso disabled:opacity-40 hover:bg-roast hover:text-cream transition-colors"
          >
            Reply
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Thread Line (vertical collapse bar) ─────────────────────────────────────
function ThreadLine({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Collapse thread"
      className="group relative ml-3.5 w-px self-stretch bg-cream hover:bg-crema transition-colors"
    >
      <span className="sr-only">Collapse</span>
    </button>
  );
}

// ─── Comment Node (recursive) ─────────────────────────────────────────────────
function CommentNode({
  comment,
  depth = 0,
  onAddReply,
}: {
  comment: Comment;
  depth?: number;
  onAddReply: (parentId: string, body: string) => void;
}) {
  const [collapsed, setCollapsed] = useState(comment.collapsed);
  const [replying, setReplying] = useState(false);
  const [upvoted, setUpvoted] = useState(comment.userUpvoted);
  const [upvotes, setUpvotes] = useState(comment.upvotes);

  const hasReplies = comment.replies.length > 0;
  const maxDepth = 4;

  function handleUpvote() {
    setUpvoted((v) => !v);
    setUpvotes((n) => (upvoted ? n - 1 : n + 1));
  }

  return (
    <div className={cn("flex gap-2", depth > 0 && "mt-3")}>
      {/* Avatar + thread line */}
      <div className="flex flex-col items-center gap-1">
        <Avatar initials={comment.avatar} role={comment.role} />
        {hasReplies && !collapsed && (
          <ThreadLine onClick={() => setCollapsed(true)} />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 pb-1">
        {/* Header */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-espresso">{comment.author}</span>
          <RoleBadge role={comment.role} />
          <span className="text-xs text-muted">{comment.timestamp}</span>
          {hasReplies && collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              className="ml-1 inline-flex items-center gap-1 rounded-sm bg-cream px-2 py-0.5 text-xs font-semibold text-roast hover:bg-crema/20"
            >
              <ChevronRight className="h-3 w-3" />
              {comment.replies.length} hidden
            </button>
          )}
        </div>

        {/* Body */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              key="body"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
            >
              <p className="mt-1.5 text-sm leading-relaxed text-roast">{comment.body}</p>

              {/* Actions */}
              <div className="mt-2 flex items-center gap-3">
                <button
                  onClick={handleUpvote}
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-semibold transition-colors",
                    upvoted ? "text-crema" : "text-muted hover:text-crema"
                  )}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  {upvotes}
                </button>

                {depth < maxDepth && (
                  <button
                    onClick={() => setReplying((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-espresso"
                  >
                    <Reply className="h-3.5 w-3.5" />
                    Reply
                  </button>
                )}

                {hasReplies && (
                  <button
                    onClick={() => setCollapsed((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs text-muted hover:text-espresso"
                  >
                    <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", collapsed && "-rotate-90")} />
                    {collapsed ? "Expand" : "Collapse"}
                  </button>
                )}
              </div>

              {/* Inline reply box */}
              <AnimatePresence>
                {replying && (
                  <InlineReplyBox
                    key="reply-box"
                    onSubmit={(body) => { onAddReply(comment.id, body); setReplying(false); }}
                    onCancel={() => setReplying(false)}
                  />
                )}
              </AnimatePresence>

              {/* Nested replies */}
              {hasReplies && (
                <div className="mt-3 space-y-0">
                  {comment.replies.map((reply) => (
                    <CommentNode
                      key={reply.id}
                      comment={reply}
                      depth={depth + 1}
                      onAddReply={onAddReply}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Comment Thread Root ───────────────────────────────────────────────────────
export function CommentThread({ initialComments, threadId }: { initialComments: Comment[]; threadId: string }) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newBody, setNewBody] = useState("");

  function addReply(parentId: string, body: string) {
    const newReply: Comment = {
      id: `new-${Date.now()}`,
      author: "You",
      avatar: "YO",
      role: "Member",
      body,
      upvotes: 0,
      userUpvoted: false,
      timestamp: "Just now",
      collapsed: false,
      replies: [],
    };

    function insertReply(nodes: Comment[]): Comment[] {
      return nodes.map((c) => {
        if (c.id === parentId) return { ...c, replies: [...c.replies, newReply] };
        return { ...c, replies: insertReply(c.replies) };
      });
    }

    setComments((prev) => insertReply(prev));
  }

  function addTopLevel() {
    if (!newBody.trim()) return;
    const fresh: Comment = {
      id: `top-${Date.now()}`,
      author: "You",
      avatar: "YO",
      role: "Member",
      body: newBody.trim(),
      upvotes: 0,
      userUpvoted: false,
      timestamp: "Just now",
      collapsed: false,
      replies: [],
    };
    setComments((prev) => [...prev, fresh]);
    setNewBody("");
  }

  return (
    <div>
      {/* Top-level reply box */}
      <div className="mb-6 rounded-xl border border-cream bg-milk p-4">
        <div className="flex items-start gap-3">
          <Avatar initials="YO" role="Member" />
          <div className="flex-1">
            <textarea
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Join the conversation…"
              rows={3}
              className="w-full resize-none bg-transparent text-sm text-espresso placeholder-muted/60 outline-none"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-muted">
                <Coffee className="inline h-3 w-3 mr-1" />
                Brew some thoughts
              </span>
              <button
                disabled={!newBody.trim()}
                onClick={addTopLevel}
                className="rounded-md bg-espresso px-4 py-1.5 text-xs font-bold text-crema disabled:opacity-40 hover:bg-roast transition-colors"
              >
                Post Reply
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comment list */}
      <div className="space-y-5">
        {comments.length === 0 && (
          <div className="py-12 text-center text-sm text-muted">
            <MessageCircle className="mx-auto mb-2 h-6 w-6 opacity-40" />
            No replies yet. Be the first to brew some thoughts.
          </div>
        )}
        {comments.map((c) => (
          <CommentNode key={c.id} comment={c} depth={0} onAddReply={addReply} />
        ))}
      </div>
    </div>
  );
}
