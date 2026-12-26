import type { ApiResponse } from "./api";
import type { api } from "./api";

export type Cafe = ApiResponse<typeof api, "listCafes">["cafes"][number];
export type Community = ApiResponse<typeof api, "getCommunity">;

export const DISTRICTS = [
  "Ernakulam", "Thrissur", "Thiruvananthapuram", "Kozhikode", "Kottayam",
  "Alappuzha", "Palakkad", "Kannur", "Wayanad", "Kollam", "Malappuram",
  "Idukki", "Pathanamthitta", "Kasaragod",
];

export const VIBES = ["Work-friendly", "Quiet", "Outdoor seating", "Date spot", "Group-friendly", "Parking", "Wi-Fi", "Pet-friendly", "Rainy-day cozy", "Sunset view"];

interface HourSlot { day_of_week: string; open_time: string | null; close_time: string | null }
const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

export function parseHours(json: string): HourSlot[] {
  try { const v = JSON.parse(json); return Array.isArray(v) ? v : []; } catch { return []; }
}

function toMin(hhmm: string | null): number | null {
  if (!hhmm || hhmm.length < 3) return null;
  const s = hhmm.padStart(4, "0");
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(2, 4));
}
export function fmtTime(hhmm: string | null): string {
  const m = toMin(hhmm);
  if (m === null) return "—";
  const h24 = Math.floor(m / 60) % 24, mm = m % 60;
  const ap = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(mm).padStart(2, "0")} ${ap}`;
}

export type OpenState = { state: "open" | "closing-soon" | "closed" | "unknown"; label: string };

export function openStatus(cafe: Cafe, now = new Date()): OpenState {
  const hours = parseHours(cafe.hoursJson);
  if (!hours.length) return { state: "unknown", label: "Timings not listed" };
  const ist = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const day = DAYS[ist.getDay()]!;
  const mins = ist.getHours() * 60 + ist.getMinutes();
  const today = hours.filter((h) => h.day_of_week === day);
  if (!today.length) return { state: "unknown", label: "Timings not listed today" };
  for (const slot of today) {
    const open = toMin(slot.open_time);
    let close = toMin(slot.close_time);
    if (open === null) continue;
    if (close === null || close === 0) close = 24 * 60;
    if (close <= open) close += 24 * 60;
    if (mins >= open && mins < close) {
      const left = close - mins;
      if (left <= 60) return { state: "closing-soon", label: `Closing soon · ${fmtTime(slot.close_time)}` };
      return { state: "open", label: `Open now · till ${fmtTime(slot.close_time)}` };
    }
  }
  const next = today.map((s) => toMin(s.open_time)).filter((m): m is number => m !== null && m > mins).sort((a, b) => a - b)[0];
  return { state: "closed", label: next !== undefined ? `Closed · opens ${fmtTime(String(Math.floor(next / 60)).padStart(2, "0") + String(next % 60).padStart(2, "0"))}` : "Closed now" };
}

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371, dLat = ((bLat - aLat) * Math.PI) / 180, dLng = ((bLng - aLng) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

const SYNONYMS: Record<string, string[]> = {
  kapi: ["coffee", "cafe"], kaapi: ["coffee"], chaya: ["tea", "chai"], chai: ["tea"],
  kochi: ["ernakulam", "fort kochi", "mattancherry"], cochin: ["ernakulam", "kochi"],
  trissur: ["thrissur"], trichur: ["thrissur"], tvm: ["thiruvananthapuram"],
  trivandrum: ["thiruvananthapuram"], calicut: ["kozhikode"], alleppey: ["alappuzha"],
  bakery: ["bake", "bakers"], wifi: ["work-friendly"], work: ["work-friendly"],
};

function norm(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
function editDist(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length]![b.length]!;
}

/** Manglish-friendly, typo-tolerant match score. Higher is better, 0 = no match. */
export function searchScore(cafe: Cafe, query: string): number {
  const q = norm(query);
  if (!q) return 1;
  const hay = norm(`${cafe.name} ${cafe.area} ${cafe.locality} ${cafe.district} ${cafe.street} ${cafe.tags.join(" ")}`);
  let score = 0;
  for (const token of q.split(" ")) {
    if (!token) continue;
    const variants = [token, ...(SYNONYMS[token] ?? [])];
    let best = 0;
    for (const v of variants) {
      if (hay.includes(v)) best = Math.max(best, v === token ? 10 : 7);
      else if (v.length >= 4) {
        for (const word of hay.split(" ")) {
          if (Math.abs(word.length - v.length) <= 2 && editDist(word, v) <= (v.length > 6 ? 2 : 1)) { best = Math.max(best, 5); break; }
        }
      }
    }
    if (best === 0) return 0;
    score += best;
  }
  if (norm(cafe.name).startsWith(q)) score += 15;
  return score;
}

export function directionsUrl(cafe: Cafe): string {
  const q = encodeURIComponent(`${cafe.name}, ${cafe.street ? cafe.street + ", " : ""}${cafe.locality}, ${cafe.district}, Kerala`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export const ML_WORDS: Array<{ ml: string; en: string; note: string }> = [
  { ml: "കാപ്പി", en: "Coffee", note: "the reason we're all here" },
  { ml: "ചായ", en: "Tea", note: "coffee's beloved rival" },
  { ml: "കൂട്ടായ്മ", en: "Community", note: "what Cozy Coffee is built on" },
  { ml: "സൗഹൃദം", en: "Friendship", note: "best served warm" },
  { ml: "മഴ", en: "Rain", note: "Kerala's favourite cafe weather" },
  { ml: "രുചി", en: "Taste", note: "in every single sip" },
  { ml: "വീട്", en: "Home", note: "a cafe should feel like one" },
  { ml: "സ്നേഹം", en: "Love", note: "the secret ingredient" },
  { ml: "പുസ്തകം", en: "Book", note: "coffee's quiet companion" },
  { ml: "സായാഹ്നം", en: "Evening", note: "golden hour, golden brew" },
  { ml: "കടൽ", en: "Sea", note: "Fort Kochi sunsets pair well" },
  { ml: "മല", en: "Hill", note: "Wayanad coffee country" },
  { ml: "പൂവ്", en: "Flower", note: "latte art, but make it Kerala" },
  { ml: "സംഗീതം", en: "Music", note: "soft tunes, softer chairs" },
];
