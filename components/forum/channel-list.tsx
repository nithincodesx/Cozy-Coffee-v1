"use client";

import { cn } from "@/lib/utils";
import type { Channel } from "@/lib/forum-mock";

interface ChannelListProps {
  channels: Channel[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
}

export function ChannelList({ channels, activeId, onSelect }: ChannelListProps) {
  return (
    <nav className="rounded-xl border border-cream bg-milk overflow-hidden">
      <div className="border-b border-cream px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Channels</p>
      </div>
      <ul className="p-2 space-y-0.5">
        <li>
          <button
            onClick={() => onSelect(null)}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
              activeId === null
                ? "bg-espresso text-crema"
                : "text-muted hover:bg-cream hover:text-espresso"
            )}
          >
            <span className="text-base">🏠</span>
            All Channels
            <span className={cn(
              "ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-bold",
              activeId === null ? "bg-crema/30 text-crema" : "bg-cream text-muted"
            )}>
              {channels.reduce((sum, c) => sum + c.postCount, 0)}
            </span>
          </button>
        </li>

        {channels.map((ch) => (
          <li key={ch.id}>
            <button
              onClick={() => onSelect(ch.id === activeId ? null : ch.id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                activeId === ch.id
                  ? "bg-espresso font-semibold text-crema"
                  : "font-medium text-muted hover:bg-cream hover:text-espresso"
              )}
            >
              <span className="text-base">{ch.icon}</span>
              <span className="flex-1 truncate text-left">{ch.name}</span>
              <span className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                activeId === ch.id ? "bg-crema/30 text-crema" : "bg-cream text-muted"
              )}>
                {ch.postCount}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
