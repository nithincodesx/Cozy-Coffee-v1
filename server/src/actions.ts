import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq, and, sql } from "drizzle-orm";
import * as schema from "./schema";
import { CAFE_SEED } from "./cafes-data";
import { CAFE_PHOTO_SEED_1 } from "./cafe-photos-data-1";
import { CAFE_PHOTO_SEED_2 } from "./cafe-photos-data-2";
import { CAFE_PHOTO_SEED_3 } from "./cafe-photos-data-3";
import { CAFE_PHOTO_SEED_4 } from "./cafe-photos-data-4";
import { CAFE_PHOTO_SEED_5 } from "./cafe-photos-data-5";
import { CAFE_PHOTO_SEED_6 } from "./cafe-photos-data-6";

/** All 52 real, verified cafe photos as text seed data. The site never bundles
 *  image files and never hotlinks expiring signed CDN URLs: populateCafePhotos
 *  decodes these into owned blob storage and every photo loads by link. */
const CAFE_PHOTO_SEED: Record<string, { sourceUrl: string; jpegBase64: string }> = {
  ...CAFE_PHOTO_SEED_1, ...CAFE_PHOTO_SEED_2, ...CAFE_PHOTO_SEED_3,
  ...CAFE_PHOTO_SEED_4, ...CAFE_PHOTO_SEED_5, ...CAFE_PHOTO_SEED_6,
};
/** Universal fallback photo (Wild Buff's Coffee lattes — real, verified, no
 *  people, no readable branding). Shown whenever a cafe has no photo yet or
 *  its photo link fails, so a broken image never appears. */
const DEFAULT_PHOTO_PLACE_ID = "1211350676803069";

/** Refresh/photo writes: the owner, a verified delegate (daily schedule /
 *  owner's Muse), or a spawned refresh task proving itself with the one-time
 *  token it was given. A missing viewer alone grants nothing — signed-out
 *  guests have no viewer either. */
function isOwnerOrDelegate(ctx: Ctx): boolean {
  const v = ctx.viewer;
  if (!v) return false;
  if ("onBehalfOf" in v && v.onBehalfOf) return false;
  // Owner on the page, owner's Muse (delegate "agent") and owner's daily
  // schedule (delegate "schedule") all arrive with isOwner true.
  return v.isOwner;
}
async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function canRefresh(ctx: Ctx, token?: string): Promise<boolean> {
  if (isOwnerOrDelegate(ctx)) return true;
  if (!token) return false;
  const db = ctx.db<typeof schema>();
  const [row] = await db.select().from(schema.refreshTokens)
    .where(eq(schema.refreshTokens.tokenHash, await sha256Hex(token)));
  return !!row && row.expiresAt.getTime() > Date.now();
}
/** Only stable place-page hosts may be stored as a photo source link. */
function safeSourceUrl(url: string): string {
  try {
    const u = new URL(url);
    const ok = ["www.google.com", "maps.google.com", "www.instagram.com",
      "www.facebook.com", "www.tripadvisor.com"].includes(u.hostname);
    return u.protocol === "https:" && ok ? url : "";
  } catch { return ""; }
}

async function seedCafes(ctx: Ctx): Promise<{ inserted: number; total: number }> {
  const db = ctx.db<typeof schema>();
  const existing = await db.select({ placeId: schema.cafes.placeId }).from(schema.cafes);
  const have = new Set(existing.map((r) => r.placeId));
  const missing = CAFE_SEED.filter((c) => !have.has(c.placeId));
  for (let i = 0; i < missing.length; i += 50) {
    const chunk = missing.slice(i, i + 50);
    if (!chunk.length) continue;
    await db.insert(schema.cafes).values(chunk.map((c) => ({
      placeId: c.placeId, name: c.name, district: c.district, area: c.area,
      locality: c.locality, street: c.street, lat: c.lat, lng: c.lng, phone: c.phone,
      rating: c.rating, ratingCount: c.ratingCount, priceLevel: c.priceLevel,
      hoursJson: JSON.stringify(c.hours), hasPhoto: c.hasPhoto ? 1 : 0,
      source: "places", verifiedAt: "2026-12-26",
    }))).onConflictDoNothing();
  }
  return { inserted: missing.length, total: have.size + missing.length };
}

const cafeOut = z.object({
  placeId: z.string(), name: z.string(), district: z.string(), area: z.string(),
  locality: z.string(), street: z.string(), lat: z.number(), lng: z.number(),
  phone: z.string(), rating: z.number().nullable(), ratingCount: z.number().nullable(),
  priceLevel: z.number().nullable(), hoursJson: z.string(), hasPhoto: z.boolean(),
  source: z.string(), verifiedAt: z.string(),
  saveCount: z.number(), reviewCount: z.number(), communityRating: z.number().nullable(),
  photoUrl: z.string().nullable(), photoSourceUrl: z.string(), photoUpdatedAt: z.string().nullable(),
  tags: z.array(z.string()),
});
const ok = z.object({ ok: z.boolean(), message: z.string() });

export const Actions = {
  populateCafes: defineAction({
    description: "Seeds the researched real Kerala cafe directory once (idempotent, never wipes community data).",
    request: z.object({}),
    response: z.object({ inserted: z.number(), total: z.number() }),
    async handler(ctx) {
      const result = await seedCafes(ctx);
      ctx.invalidateQueries();
      return result;
    },
  }),

  populateCafePhotos: defineAction({
    description: "Seeds the 52 real cafe photos into owned blob storage once (idempotent; never overwrites a refreshed photo) so every photo loads by link.",
    request: z.object({}),
    response: z.object({ inserted: z.number(), total: z.number() }),
    async handler(ctx) {
      await seedCafes(ctx);
      const db = ctx.db<typeof schema>();
      const existing = await db.select({ placeId: schema.cafePhotos.placeId }).from(schema.cafePhotos);
      const have = new Set(existing.map((r) => r.placeId));
      let inserted = 0;
      for (const [placeId, seed] of Object.entries(CAFE_PHOTO_SEED)) {
        if (have.has(placeId)) continue;
        const key = `cafe-photo-${placeId}-seed`;
        const bytes = Uint8Array.from(atob(seed.jpegBase64), (c) => c.charCodeAt(0));
        await ctx.blobs.put(key, bytes, { contentType: "image/jpeg" });
        await db.insert(schema.cafePhotos).values({ placeId, blobKey: key, sourceUrl: seed.sourceUrl })
          .onConflictDoNothing();
        inserted++;
      }
      ctx.invalidateQueries();
      return { inserted, total: have.size + inserted };
    },
  }),

  refreshCafesFromGoogle: defineAction({
    description: "Daily refresh: checks the stalest cafes against Google (Maps/Search) for updated photos, ratings, hours and phone, and saves verified changes so cafe updates flow in automatically.",
    request: z.object({ batchSize: z.number().int().min(1).max(40).default(24) }),
    response: z.object({ ok: z.boolean(), message: z.string(), queued: z.number() }),
    async handler(ctx, args) {
      if (!isOwnerOrDelegate(ctx)) return { ok: false, message: "Only the Cozy Coffee owner can start a Google refresh.", queued: 0 };
      const db = ctx.db<typeof schema>();
      const [rows, photos] = await Promise.all([
        db.select().from(schema.cafes).orderBy(asc(schema.cafes.verifiedAt), asc(schema.cafes.id)),
        db.select().from(schema.cafePhotos),
      ]);
      const photoBy = new Map(photos.map((p) => [p.placeId, p]));
      // Stalest first; cafes that already show a photo get checked before
      // photo-less ones at the same staleness, so visible pics stay current.
      const batch = [...rows]
        .sort((a, b) => a.verifiedAt.localeCompare(b.verifiedAt)
          || Number(photoBy.has(b.placeId)) - Number(photoBy.has(a.placeId)))
        .slice(0, args.batchSize);
      if (!batch.length) return { ok: false, message: "No cafes to refresh yet.", queued: 0 };
      const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
      const refreshToken = [...tokenBytes].map((b) => b.toString(16).padStart(2, "0")).join("");
      await db.insert(schema.refreshTokens).values({
        tokenHash: await sha256Hex(refreshToken),
        expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      });
      const list = batch.map((c) => {
        const p = photoBy.get(c.placeId);
        return `- placeId ${c.placeId}: "${c.name}", ${c.area}, ${c.district}, Kerala (${c.lat}, ${c.lng})`
          + `${p ? `, current photo source: ${p.sourceUrl || "seed snapshot"}` : ", no photo yet"}`
          + `, last verified ${c.verifiedAt}`;
      }).join("\n");
      const message = [
        "Daily Cozy Coffee refresh from Google. For each cafe below, check Google Maps / Google Search for the SAME cafe (match name + area/locality; skip if unsure — never guess).",
        "1. Photo: find the cafe's latest real photo on its Google listing. Download ONE photo that clearly shows this cafe/coffee/food, with NO identifiable people, NO children, NO visible phone numbers. Save it by calling the saveCafePhoto action with placeId, the downloaded file as photoBase64 (pass the file path as {\"$file\": \"<path>\"}), photoMime, and sourceUrl = the cafe's stable Google Maps place URL (never a signed/expiring image CDN link). Only save when the photo is newer/different from what we have or the cafe has none; if Google's photo shows people, keep ours and skip.",
        "2. Info: if Google shows a different rating, rating count, phone, or opening hours, call updateCafeInfo with only the verified changed fields (hoursJson as a JSON array of {day_of_week, open_time, close_time} with HHMM times) and the Google Maps sourceUrl.",
        "3. Finish by calling recordGoogleRefresh with checked = number of cafes you checked, updated = number you changed, and a short note.",
        `Pass refreshToken "${refreshToken}" in every saveCafePhoto, updateCafeInfo and recordGoogleRefresh call — it proves this refresh task is authorised. Do not share it elsewhere.`,
        "Cafes to check today:",
        list,
      ].join("\n");
      const started = await ctx.agent.spawnTask(message, {
        expectsAction: "recordGoogleRefresh",
        dedupeKey: `google-refresh-${new Date().toISOString().slice(0, 10)}`,
      });
      if (!started.ok) return { ok: false, message: `Could not start the Google refresh: ${started.error}`, queued: 0 };
      return { ok: true, message: `Checking ${batch.length} cafes against Google — updated photos and info will appear here automatically.`, queued: batch.length };
    },
  }),

  saveCafePhoto: defineAction({
    description: "Saves a verified real cafe photo (from the daily Google refresh) into owned storage; the site loads it by link from then on.",
    request: z.object({
      placeId: z.string().min(1).max(64),
      photoBase64: z.string().min(100).max(8000000),
      photoMime: z.string().max(40).default("image/jpeg"),
      sourceUrl: z.string().max(500).default(""),
      refreshToken: z.string().max(128).optional(),
    }),
    response: ok,
    async handler(ctx, args) {
      if (!(await canRefresh(ctx, args.refreshToken))) return { ok: false, message: "Only the Cozy Coffee owner or its refresh can save cafe photos." };
      args = { ...args, sourceUrl: safeSourceUrl(args.sourceUrl) };
      if (!args.photoMime.startsWith("image/")) return { ok: false, message: "Photo must be an image file." };
      const db = ctx.db<typeof schema>();
      const [cafe] = await db.select().from(schema.cafes).where(eq(schema.cafes.placeId, args.placeId));
      if (!cafe) return { ok: false, message: "Cafe not found." };
      const key = `cafe-photo-${args.placeId}-${Date.now()}`;
      const bytes = Uint8Array.from(atob(args.photoBase64), (c) => c.charCodeAt(0));
      await ctx.blobs.put(key, bytes, { contentType: args.photoMime });
      await db.insert(schema.cafePhotos)
        .values({ placeId: args.placeId, blobKey: key, sourceUrl: args.sourceUrl, updatedAt: new Date() })
        .onConflictDoUpdate({ target: schema.cafePhotos.placeId, set: { blobKey: key, sourceUrl: args.sourceUrl, updatedAt: new Date() } });
      await db.update(schema.cafes)
        .set({ hasPhoto: 1, verifiedAt: new Date().toISOString().slice(0, 10) })
        .where(eq(schema.cafes.placeId, args.placeId));
      ctx.invalidateQueries();
      return { ok: true, message: `Photo updated for ${cafe.name}.` };
    },
  }),

  updateCafeInfo: defineAction({
    description: "Updates a cafe's verified rating, phone or hours from the daily Google refresh.",
    request: z.object({
      placeId: z.string().min(1).max(64),
      rating: z.number().min(0).max(5).optional(),
      ratingCount: z.number().int().min(0).max(1000000).optional(),
      phone: z.string().max(30).optional(),
      hoursJson: z.string().max(4000).optional(),
      sourceUrl: z.string().max(500).default(""),
      refreshToken: z.string().max(128).optional(),
    }),
    response: ok,
    async handler(ctx, args) {
      if (!(await canRefresh(ctx, args.refreshToken))) return { ok: false, message: "Only the Cozy Coffee owner or its refresh can update cafe info." };
      const db = ctx.db<typeof schema>();
      const [cafe] = await db.select().from(schema.cafes).where(eq(schema.cafes.placeId, args.placeId));
      if (!cafe) return { ok: false, message: "Cafe not found." };
      const set: Partial<typeof cafe> = { verifiedAt: new Date().toISOString().slice(0, 10) };
      if (args.rating !== undefined) set.rating = args.rating;
      if (args.ratingCount !== undefined) set.ratingCount = args.ratingCount;
      if (args.phone !== undefined) set.phone = args.phone;
      if (args.hoursJson !== undefined) {
        try { if (!Array.isArray(JSON.parse(args.hoursJson))) throw new Error("bad hours"); }
        catch { return { ok: false, message: "hoursJson must be a JSON array." }; }
        set.hoursJson = args.hoursJson;
      }
      await db.update(schema.cafes).set(set).where(eq(schema.cafes.placeId, args.placeId));
      ctx.invalidateQueries();
      return { ok: true, message: `Info updated for ${cafe.name}.` };
    },
  }),

  recordGoogleRefresh: defineAction({
    description: "Records a finished daily Google refresh (checked/updated counts) for the site's freshness label.",
    request: z.object({
      checked: z.number().int().min(0).max(1000).default(0),
      updated: z.number().int().min(0).max(1000).default(0),
      note: z.string().max(500).default(""),
      refreshToken: z.string().max(128).optional(),
    }),
    response: ok,
    async handler(ctx, args) {
      if (!(await canRefresh(ctx, args.refreshToken))) return { ok: false, message: "Only the Cozy Coffee refresh can record a refresh." };
      await ctx.db<typeof schema>().insert(schema.refreshLog)
        .values({ kind: "google", checked: args.checked, updated: args.updated, note: args.note });
      ctx.invalidateQueries();
      return { ok: true, message: "Google refresh recorded." };
    },
  }),

  listCafes: defineAction({
    description: "Lists all real cafes with community save/review/tag aggregates.",
    request: z.object({}),
    response: z.object({ cafes: z.array(cafeOut), defaultPhotoUrl: z.string().nullable(), lastGoogleRefreshAt: z.string().nullable() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const [rows, favs, revs, tags, photos, lastRefresh] = await Promise.all([
        db.select().from(schema.cafes).orderBy(asc(schema.cafes.id)),
        db.select().from(schema.favorites),
        db.select().from(schema.reviews),
        db.select().from(schema.cafeTags),
        db.select().from(schema.cafePhotos),
        db.select().from(schema.refreshLog).orderBy(desc(schema.refreshLog.id)).limit(1),
      ]);
      const photoBy = new Map(photos.map((p) => [p.placeId, p]));
      const photoUrls = new Map<string, string>();
      await Promise.all(photos.map(async (p) => {
        const url = await ctx.blobs.getUrl(p.blobKey).catch(() => null);
        if (url) photoUrls.set(p.placeId, url);
      }));
      const saveMap = new Map<string, number>();
      for (const f of favs) if (f.kind === "saved") saveMap.set(f.placeId, (saveMap.get(f.placeId) ?? 0) + 1);
      const revMap = new Map<string, { n: number; sum: number }>();
      for (const r of revs) { const e = revMap.get(r.placeId) ?? { n: 0, sum: 0 }; e.n++; e.sum += r.rating; revMap.set(r.placeId, e); }
      const tagMap = new Map<string, Set<string>>();
      for (const t of tags) { if (!tagMap.has(t.placeId)) tagMap.set(t.placeId, new Set()); tagMap.get(t.placeId)!.add(t.tag); }
      return {
        defaultPhotoUrl: photoUrls.get(DEFAULT_PHOTO_PLACE_ID) ?? null,
        lastGoogleRefreshAt: lastRefresh[0]?.createdAt.toISOString() ?? null,
        cafes: rows.map((r) => {
          const rv = revMap.get(r.placeId);
          return {
            placeId: r.placeId, name: r.name, district: r.district, area: r.area, locality: r.locality,
            street: r.street, lat: r.lat, lng: r.lng, phone: r.phone, rating: r.rating,
            ratingCount: r.ratingCount, priceLevel: r.priceLevel, hoursJson: r.hoursJson,
            hasPhoto: photoUrls.has(r.placeId), source: r.source, verifiedAt: r.verifiedAt,
            photoUrl: photoUrls.get(r.placeId) ?? null,
            photoSourceUrl: photoBy.get(r.placeId)?.sourceUrl ?? "",
            photoUpdatedAt: photoBy.get(r.placeId)?.updatedAt.toISOString() ?? null,
            saveCount: saveMap.get(r.placeId) ?? 0, reviewCount: rv?.n ?? 0,
            communityRating: rv ? Math.round((rv.sum / rv.n) * 10) / 10 : null,
            tags: [...(tagMap.get(r.placeId) ?? [])],
          };
        }),
      };
    },
  }),

  getCommunity: defineAction({
    description: "Returns favorites, visited passport, reviews, posts, meetups, suggestions and contributor leaderboard.",
    request: z.object({}),
    response: z.object({
      saved: z.array(z.string()), visited: z.array(z.string()),
      reviews: z.array(z.object({ id: z.number(), placeId: z.string(), author: z.string(), rating: z.number(), text: z.string(), photoUrl: z.string().nullable(), helpful: z.number(), reported: z.boolean(), createdAt: z.string() })),
      posts: z.array(z.object({ id: z.number(), author: z.string(), title: z.string(), text: z.string(), district: z.string(), likes: z.number(), createdAt: z.string() })),
      meetups: z.array(z.object({ id: z.number(), title: z.string(), host: z.string(), placeId: z.string(), cafeName: z.string(), district: z.string(), dateText: z.string(), note: z.string(), rsvps: z.array(z.string()) })),
      suggestions: z.array(z.object({ id: z.number(), name: z.string(), district: z.string(), area: z.string(), note: z.string(), author: z.string(), status: z.string() })),
      leaderboard: z.array(z.object({ name: z.string(), points: z.number(), detail: z.string() })),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const [favs, revs, posts, meets, rsvpRows, sugg] = await Promise.all([
        db.select().from(schema.favorites),
        db.select().from(schema.reviews).orderBy(desc(schema.reviews.id)).limit(200),
        db.select().from(schema.posts).orderBy(desc(schema.posts.id)).limit(100),
        db.select().from(schema.meetups).orderBy(desc(schema.meetups.id)).limit(100),
        db.select().from(schema.rsvps),
        db.select().from(schema.suggestions).orderBy(desc(schema.suggestions.id)).limit(100),
      ]);
      const reviews = await Promise.all(revs.map(async (r) => ({
        id: r.id, placeId: r.placeId, author: r.author, rating: r.rating, text: r.text,
        photoUrl: r.photoBlobKey ? await ctx.blobs.getUrl(r.photoBlobKey).catch(() => null) : null,
        helpful: r.helpful, reported: r.reported === 1, createdAt: r.createdAt.toISOString(),
      })));
      const scores = new Map<string, { points: number; parts: string[] }>();
      const add = (name: string, pts: number, label: string) => {
        const n = name.trim(); if (!n) return;
        const e = scores.get(n) ?? { points: 0, parts: [] }; e.points += pts; e.parts.push(label); scores.set(n, e);
      };
      revs.forEach((r) => add(r.author, 10, "review"));
      posts.forEach((p) => add(p.author, 5, "post"));
      meets.forEach((m) => add(m.host, 15, "meetup"));
      sugg.forEach((s) => add(s.author, 8, "cafe suggestion"));
      const leaderboard = [...scores.entries()].map(([name, v]) => ({
        name, points: v.points,
        detail: [...new Set(v.parts)].map((p) => `${v.parts.filter((x) => x === p).length} ${p}${v.parts.filter((x) => x === p).length > 1 ? "s" : ""}`).join(" · "),
      })).sort((a, b) => b.points - a.points).slice(0, 10);
      return {
        saved: favs.filter((f) => f.kind === "saved").map((f) => f.placeId),
        visited: favs.filter((f) => f.kind === "visited").map((f) => f.placeId),
        reviews,
        posts: posts.map((p) => ({ id: p.id, author: p.author, title: p.title, text: p.text, district: p.district, likes: p.likes, createdAt: p.createdAt.toISOString() })),
        meetups: meets.map((m) => ({ id: m.id, title: m.title, host: m.host, placeId: m.placeId, cafeName: m.cafeName, district: m.district, dateText: m.dateText, note: m.note, rsvps: rsvpRows.filter((r) => r.meetupId === m.id).map((r) => r.name) })),
        suggestions: sugg.map((s) => ({ id: s.id, name: s.name, district: s.district, area: s.area, note: s.note, author: s.author, status: s.status })),
        leaderboard,
      };
    },
  }),

  toggleFavorite: defineAction({
    description: "Saves/unsaves a cafe or marks it visited in the passport.",
    request: z.object({ placeId: z.string().min(1).max(64), kind: z.enum(["saved", "visited"]) }),
    response: z.object({ active: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.favorites)
        .where(and(eq(schema.favorites.placeId, args.placeId), eq(schema.favorites.kind, args.kind)));
      if (existing.length) {
        await db.delete(schema.favorites).where(and(eq(schema.favorites.placeId, args.placeId), eq(schema.favorites.kind, args.kind)));
        ctx.invalidateQueries(); return { active: false };
      }
      await db.insert(schema.favorites).values({ placeId: args.placeId, kind: args.kind });
      ctx.invalidateQueries(); return { active: true };
    },
  }),

  addReview: defineAction({
    description: "Adds a real community review, optionally with a photo.",
    request: z.object({
      placeId: z.string().min(1).max(64), author: z.string().trim().min(1).max(60),
      rating: z.number().int().min(1).max(5), text: z.string().trim().min(2).max(1000),
      photoBase64: z.string().max(4000000).optional(), photoMime: z.string().max(40).optional(),
    }),
    response: ok,
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      let key: string | null = null;
      if (args.photoBase64 && args.photoMime?.startsWith("image/")) {
        key = `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const bytes = Uint8Array.from(atob(args.photoBase64), (c) => c.charCodeAt(0));
        await ctx.blobs.put(key, bytes, { contentType: args.photoMime });
      }
      await db.insert(schema.reviews).values({ placeId: args.placeId, author: args.author, rating: args.rating, text: args.text, photoBlobKey: key });
      ctx.invalidateQueries();
      return { ok: true, message: "Review posted. Thank you for helping the community!" };
    },
  }),

  voteReview: defineAction({
    description: "Marks a review helpful or reports it for moderation.",
    request: z.object({ id: z.number().int(), action: z.enum(["helpful", "report"]) }),
    response: ok,
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.action === "helpful") await db.update(schema.reviews).set({ helpful: sql`${schema.reviews.helpful} + 1` }).where(eq(schema.reviews.id, args.id));
      else await db.update(schema.reviews).set({ reported: 1 }).where(eq(schema.reviews.id, args.id));
      ctx.invalidateQueries();
      return { ok: true, message: args.action === "helpful" ? "Marked helpful." : "Reported — thanks, we'll take a look." };
    },
  }),

  addTag: defineAction({
    description: "Community-tags a cafe vibe (work-friendly, quiet, outdoor, etc.).",
    request: z.object({ placeId: z.string().min(1).max(64), tag: z.string().trim().min(2).max(40), author: z.string().trim().max(60).default("") }),
    response: ok,
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.cafeTags)
        .where(and(eq(schema.cafeTags.placeId, args.placeId), eq(schema.cafeTags.tag, args.tag)));
      if (!existing.length) await db.insert(schema.cafeTags).values({ placeId: args.placeId, tag: args.tag, author: args.author });
      ctx.invalidateQueries();
      return { ok: true, message: `Tagged “${args.tag}” by the community.` };
    },
  }),

  addPost: defineAction({
    description: "Posts to the community feed/forum.",
    request: z.object({ author: z.string().trim().min(1).max(60), title: z.string().trim().min(2).max(120), text: z.string().trim().min(2).max(1500), district: z.string().trim().max(60).default("") }),
    response: ok,
    async handler(ctx, args) {
      await ctx.db<typeof schema>().insert(schema.posts).values(args);
      ctx.invalidateQueries();
      return { ok: true, message: "Posted to the community feed." };
    },
  }),

  likePost: defineAction({
    description: "Likes a community post.",
    request: z.object({ id: z.number().int() }),
    response: ok,
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.update(schema.posts).set({ likes: sql`${schema.posts.likes} + 1` }).where(eq(schema.posts.id, args.id));
      ctx.invalidateQueries();
      return { ok: true, message: "Liked." };
    },
  }),

  addMeetup: defineAction({
    description: "Creates a coffee meetup or coffee walk at a cafe.",
    request: z.object({
      title: z.string().trim().min(2).max(120), host: z.string().trim().min(1).max(60),
      placeId: z.string().max(64).default(""), cafeName: z.string().trim().max(120).default(""),
      district: z.string().trim().max(60).default(""), dateText: z.string().trim().min(2).max(80),
      note: z.string().trim().max(600).default(""),
    }),
    response: ok,
    async handler(ctx, args) {
      await ctx.db<typeof schema>().insert(schema.meetups).values(args);
      ctx.invalidateQueries();
      return { ok: true, message: "Meetup created — see you there!" };
    },
  }),

  rsvpMeetup: defineAction({
    description: "RSVPs to a meetup.",
    request: z.object({ meetupId: z.number().int(), name: z.string().trim().min(1).max(60) }),
    response: ok,
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.rsvps)
        .where(and(eq(schema.rsvps.meetupId, args.meetupId), eq(schema.rsvps.name, args.name)));
      if (!existing.length) await db.insert(schema.rsvps).values(args);
      ctx.invalidateQueries();
      return { ok: true, message: existing.length ? "You're already on the list." : "You're in! RSVP saved." };
    },
  }),

  suggestCafe: defineAction({
    description: "Suggests a new cafe with duplicate check; goes to the moderation queue.",
    request: z.object({ name: z.string().trim().min(2).max(120), district: z.string().trim().min(2).max(60), area: z.string().trim().max(80).default(""), note: z.string().trim().max(600).default(""), author: z.string().trim().max(60).default("") }),
    response: z.object({ ok: z.boolean(), message: z.string(), duplicate: z.string().nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const all = await db.select({ name: schema.cafes.name, district: schema.cafes.district, area: schema.cafes.area }).from(schema.cafes);
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
      const dup = all.find((c) => norm(c.name) === norm(args.name) && c.district === args.district);
      if (dup) return { ok: false, message: `“${dup.name}” is already listed in ${dup.area}, ${dup.district}.`, duplicate: dup.name };
      await db.insert(schema.suggestions).values(args);
      ctx.invalidateQueries();
      return { ok: true, message: "Suggestion sent to the moderation queue. Thank you!", duplicate: null };
    },
  }),

  moderateSuggestion: defineAction({
    description: "Approves (adds to directory) or rejects a cafe suggestion.",
    request: z.object({ id: z.number().int(), decision: z.enum(["approved", "rejected"]), lat: z.number().optional(), lng: z.number().optional() }),
    response: ok,
    async handler(ctx, args) {
      if (!ctx.viewer?.isOwner) return { ok: false, message: "Only the Cozy Coffee owner can approve or reject suggestions." };
      const db = ctx.db<typeof schema>();
      const [s] = await db.select().from(schema.suggestions).where(eq(schema.suggestions.id, args.id));
      if (!s) return { ok: false, message: "Suggestion not found." };
      await db.update(schema.suggestions).set({ status: args.decision }).where(eq(schema.suggestions.id, args.id));
      if (args.decision === "approved") {
        // District-centre fallback coordinates are never invented for a pin:
        // approved community cafes without coordinates are listed with 0,0 and hidden from map pins.
        await db.insert(schema.cafes).values({
          placeId: `community-${s.id}`, name: s.name, district: s.district, area: s.area || s.district,
          locality: s.area || s.district, street: s.note, lat: args.lat ?? 0, lng: args.lng ?? 0,
          phone: "", rating: null, ratingCount: null, priceLevel: null, hoursJson: "[]",
          hasPhoto: 0, source: "community", verifiedAt: new Date().toISOString().slice(0, 10),
        }).onConflictDoNothing();
      }
      ctx.invalidateQueries();
      return { ok: true, message: args.decision === "approved" ? "Approved and added to the directory." : "Suggestion rejected." };
    },
  }),

  submitFeedback: defineAction({
    description: "Tester feedback / report wrong info, closed cafe, broken photo or suggestion.",
    request: z.object({ kind: z.string().trim().min(2).max(60), placeId: z.string().max(64).default(""), text: z.string().trim().min(2).max(1000), author: z.string().trim().max(60).default("") }),
    response: ok,
    async handler(ctx, args) {
      await ctx.db<typeof schema>().insert(schema.feedback).values(args);
      ctx.invalidateQueries();
      return { ok: true, message: "Thanks! Your feedback was saved for the Cozy Coffee team." };
    },
  }),
} satisfies ActionsModule;
