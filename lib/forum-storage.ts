"use client";

import { defaultChannels, mockThreads, type Channel, type Thread } from "@/lib/forum-mock";

const CHANNELS_KEY = "cozy_forum_channels";
const THREADS_KEY = "cozy_forum_threads";

export function getStoredChannels(): Channel[] {
  if (typeof window === "undefined") return defaultChannels;
  try {
    const item = window.localStorage.getItem(CHANNELS_KEY);
    if (!item) return defaultChannels;
    const parsed = JSON.parse(item);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultChannels;
  } catch {
    return defaultChannels;
  }
}

export function saveStoredChannels(channels: Channel[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHANNELS_KEY, JSON.stringify(channels));
    window.dispatchEvent(new Event("cozy-channels-update"));
  } catch {
    // ignore quota exceeded or SSR
  }
}

export function getStoredThreads(): Thread[] {
  if (typeof window === "undefined") return mockThreads;
  try {
    const item = window.localStorage.getItem(THREADS_KEY);
    if (!item) return mockThreads;
    const parsed = JSON.parse(item);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : mockThreads;
  } catch {
    return mockThreads;
  }
}

export function saveStoredThreads(threads: Thread[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THREADS_KEY, JSON.stringify(threads));
    window.dispatchEvent(new Event("cozy-threads-update"));
  } catch {
    // ignore
  }
}
