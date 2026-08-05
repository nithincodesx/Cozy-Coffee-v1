"use client";

import { useState, useEffect } from "react";
import { Settings2 } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { KarmaWidget } from "@/components/forum/karma-widget";
import { EventsWidget } from "@/components/forum/events-widget";
import { ChannelList } from "@/components/forum/channel-list";
import { ChannelManager } from "@/components/forum/channel-manager";
import { defaultChannels, type Channel } from "@/lib/forum-mock";
import { getStoredChannels, saveStoredChannels } from "@/lib/forum-storage";

interface ForumSidebarProps {
  activeChannelId: string | null;
  onChannelSelect: (id: string | null) => void;
}

export function ForumSidebar({ activeChannelId, onChannelSelect }: ForumSidebarProps) {
  const [channels, setChannels] = useState<Channel[]>(defaultChannels);
  const [showManager, setShowManager] = useState(false);

  useEffect(() => {
    setChannels(getStoredChannels());
    const handleUpdate = () => setChannels(getStoredChannels());
    window.addEventListener("cozy-channels-update", handleUpdate);
    return () => window.removeEventListener("cozy-channels-update", handleUpdate);
  }, []);

  return (
    <aside className="flex flex-col gap-4">
      {/* Channel list + manage button */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Roast Rooms</span>
          <button
            onClick={() => setShowManager(true)}
            className="inline-flex items-center gap-1 rounded-md border border-cream px-2 py-1 text-[10px] font-semibold text-muted hover:bg-cream hover:text-espresso transition-colors"
          >
            <Settings2 className="h-3 w-3" /> Customize
          </button>
        </div>
        <ChannelList channels={channels} activeId={activeChannelId} onSelect={onChannelSelect} />
      </div>

      {/* Karma widget */}
      <KarmaWidget />

      {/* Events widget */}
      <EventsWidget />

      {/* Channel Manager modal */}
      <AnimatePresence>
        {showManager && (
          <ChannelManager
            channels={channels}
            onClose={() => setShowManager(false)}
            onUpdate={(updated) => {
              setChannels(updated);
              saveStoredChannels(updated);
              setShowManager(false);
            }}
          />
        )}
      </AnimatePresence>
    </aside>
  );
}
