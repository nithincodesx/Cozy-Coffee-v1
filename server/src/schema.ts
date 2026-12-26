import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const cafes = sqliteTable("cafes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  placeId: text("place_id").notNull().unique(),
  name: text("name").notNull(),
  district: text("district").notNull(),
  area: text("area").notNull(),
  locality: text("locality").notNull().default(""),
  street: text("street").notNull().default(""),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  phone: text("phone").notNull().default(""),
  rating: real("rating"),
  ratingCount: integer("rating_count"),
  priceLevel: integer("price_level"),
  hoursJson: text("hours_json").notNull().default("[]"),
  hasPhoto: integer("has_photo").notNull().default(0),
  source: text("source").notNull().default("places"),
  verifiedAt: text("verified_at").notNull().default("2026-12-26"),
});

export const favorites = sqliteTable("favorites", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  placeId: text("place_id").notNull(),
  kind: text("kind").notNull().default("saved"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  placeId: text("place_id").notNull(),
  author: text("author").notNull(),
  rating: integer("rating").notNull(),
  text: text("text").notNull(),
  photoBlobKey: text("photo_blob_key"),
  helpful: integer("helpful").notNull().default(0),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const cafeTags = sqliteTable("cafe_tags", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  placeId: text("place_id").notNull(),
  tag: text("tag").notNull(),
  author: text("author").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  author: text("author").notNull(),
  title: text("title").notNull(),
  text: text("text").notNull(),
  district: text("district").notNull().default(""),
  likes: integer("likes").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const meetups = sqliteTable("meetups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  host: text("host").notNull(),
  placeId: text("place_id").notNull().default(""),
  cafeName: text("cafe_name").notNull().default(""),
  district: text("district").notNull().default(""),
  dateText: text("date_text").notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const rsvps = sqliteTable("rsvps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  meetupId: integer("meetup_id").notNull(),
  name: text("name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const suggestions = sqliteTable("suggestions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  district: text("district").notNull(),
  area: text("area").notNull().default(""),
  note: text("note").notNull().default(""),
  author: text("author").notNull().default(""),
  status: text("status").notNull().default("pending"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const feedback = sqliteTable("feedback", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(),
  placeId: text("place_id").notNull().default(""),
  text: text("text").notNull(),
  author: text("author").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

/** Cafe photos loaded by link: bytes live in owned blob storage, the client
 *  renders the blob URL. sourceUrl is the cafe's stable place page (Google
 *  Maps / Instagram / Facebook place page) the photo came from — never an
 *  expiring signed CDN image link. */
export const cafePhotos = sqliteTable("cafe_photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  placeId: text("place_id").notNull().unique(),
  blobKey: text("blob_key").notNull(),
  sourceUrl: text("source_url").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const refreshLog = sqliteTable("refresh_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull().default("google"),
  checked: integer("checked").notNull().default(0),
  updated: integer("updated").notNull().default(0),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

/** One-time tokens for a spawned Google-refresh task: the task callback has
 *  no viewer, so it proves itself with a token only it was given. */
export const refreshTokens = sqliteTable("refresh_tokens", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
