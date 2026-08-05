"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Settings2, Pin, Hash } from "lucide-react";
import { defaultChannels, type Channel } from "@/lib/forum-mock";
import { cn } from "@/lib/utils";

const EMOJI_GRID = ["☕", "🫖", "🌍", "🎨", "⚙️", "📚", "🏆", "🌿", "🔥", "❄️", "🍫", "🫘", "🌸", "🌙", "⭐", "🎯", "💡", "🎙️", "🌊", "🍵"];

interface ChannelManagerProps {
  channels: Channel[];
  onClose: () => void;
  onUpdate: (channels: Channel[]) => void;
}

function EmojiPicker({ selected, onSelect }: { selected: string; onSelect: (e: string) => void }) {
  return (
    <div className="grid grid-cols-10 gap-1 rounded-lg border border-cream bg-milk p-2">
      {EMOJI_GRID.map((e) => (
        <button
          key={e}
          onClick={() => onSelect(e)}
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded text-base transition-colors hover:bg-cream",
            selected === e && "bg-crema/20 ring-1 ring-crema"
          )}
        >
          {e}
        </button>
      ))}
    </div>
  );
}

function ChannelRow({
  channel,
  onDelete,
  onPin,
}: {
  channel: Channel;
  onDelete: () => void;
  onPin: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div layout className="rounded-xl border border-cream bg-milk overflow-hidden">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-cream/40 transition-colors"
      >
        <span className="text-xl">{channel.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-espresso">{channel.name}</p>
          <p className="truncate text-[11px] text-muted">{channel.description}</p>
        </div>
        <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-crema">{channel.postCount}</span>
        <Settings2 className={cn("h-4 w-4 shrink-0 text-muted transition-transform", expanded && "rotate-90")} />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t border-cream px-4 pb-4 pt-3 space-y-3">
              {/* Pinned guideline */}
              <div className="rounded-lg bg-cream/50 border border-crema/20 p-3">
                <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-crema">
                  <Pin className="h-3 w-3" /> Pinned Guideline
                </p>
                <p className="text-xs text-muted">{channel.guideline}</p>
              </div>
              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={onPin}
                  className="flex-1 rounded-md border border-cream py-1.5 text-xs font-semibold text-muted hover:bg-cream transition-colors"
                >
                  📌 Pin / Unpin
                </button>
                <button
                  onClick={onDelete}
                  className="flex-1 rounded-md border border-red-200 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors"
                >
                  🗑 Remove
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AddChannelForm({ onAdd }: { onAdd: (c: Channel) => void }) {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState("☕");
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [guideline, setGuideline] = useState("");

  function handleAdd() {
    if (!name.trim()) return;
    onAdd({
      id: `ch-${Date.now()}`,
      icon,
      name: name.trim(),
      description: desc.trim(),
      guideline: guideline.trim() || "Be kind. Share knowledge.",
      postCount: 0,
    });
    setName(""); setDesc(""); setGuideline(""); setOpen(false);
  }

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-crema/30 py-3 text-sm font-semibold text-crema hover:border-crema hover:bg-cream/40 transition-colors"
      >
        <Plus className="h-4 w-4" /> Add New Channel
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-3 rounded-xl border border-crema/30 bg-cream/40 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-crema">New Channel</p>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-muted">Icon</label>
                <EmojiPicker selected={icon} onSelect={setIcon} />
              </div>

              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Channel name" className="w-full rounded-lg border border-cream bg-milk px-3 py-2 text-sm text-espresso placeholder-muted/60 outline-none focus:border-crema" />
              <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Short description" className="w-full rounded-lg border border-cream bg-milk px-3 py-2 text-sm text-espresso placeholder-muted/60 outline-none focus:border-crema" />
              <textarea value={guideline} onChange={(e) => setGuideline(e.target.value)} placeholder="Pinned community guideline" rows={2} className="w-full resize-none rounded-lg border border-cream bg-milk px-3 py-2 text-sm text-espresso placeholder-muted/60 outline-none focus:border-crema" />

              <div className="flex gap-2 justify-end">
                <button onClick={() => setOpen(false)} className="rounded px-3 py-1.5 text-xs font-semibold text-muted hover:text-espresso">Cancel</button>
                <button disabled={!name.trim()} onClick={handleAdd} className="rounded-md bg-crema px-4 py-1.5 text-xs font-bold text-espresso disabled:opacity-40 hover:bg-roast hover:text-cream transition-colors">
                  Create Channel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ChannelManager({ channels, onClose, onUpdate }: ChannelManagerProps) {
  function deleteChannel(id: string) {
    onUpdate(channels.filter((c) => c.id !== id));
  }

  function addChannel(c: Channel) {
    onUpdate([...channels, c]);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-milk shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cream px-5 py-4">
          <div className="flex items-center gap-2">
            <Hash className="h-5 w-5 text-crema" />
            <h2 className="font-display text-xl text-espresso">Roast Room Customizer</h2>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-cream hover:text-espresso">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <AnimatePresence>
            {channels.map((ch) => (
              <ChannelRow
                key={ch.id}
                channel={ch}
                onDelete={() => deleteChannel(ch.id)}
                onPin={() => {}}
              />
            ))}
          </AnimatePresence>

          <AddChannelForm onAdd={addChannel} />
        </div>
      </motion.div>
    </div>
  );
}
