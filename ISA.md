---
project: cozy-coffee
name: Cozy Coffee
task: "Project ISA — Cozy Coffee"
principal_stated_goal: "A signed-in user can: sign in with Google, complete profile setup, add a shop (appears in the directory, on the map and on its own detail page), create a forum thread with rich text, reply to a thread, and see all of it reflected on their dashboard and profile. A signed-out user can browse home, directory, shop pages, forum and World of Coffee with real seeded data."
phase: climbing
progress: 8/50
started: 2026-12-10
updated: 2026-12-10
review_required: true
---

## Ideal State

### L3 · One sentence

Cozy Coffee gives coffee lovers a trustworthy, warm community where public discovery and signed-in contributions work end to end from real Supabase data.

### L2 · Summary

Every route lets people find, learn about, or contribute to coffee culture with a coherent experience and no dead ends.

- Signed-out visitors can browse seeded shops, coffee types, and public discussions.
- Signed-in members can manage their profile, contribute shops and forum activity, and see their real activity reflected in member surfaces.
- Supabase owns persistent data, OAuth sessions, and row-level access; public and owner-scoped reads and writes follow the existing product model.
- The existing visual design, accessible responsive behavior, and production checks hold across the completed journeys.

### L1 · Full articulation

Cozy Coffee is a full-stack community for coffee lovers. Public visitors discover real coffee shops on a directory and map, explore an encyclopedia of coffee types, and read community discussions. Members sign in with Google, complete a profile, add coffee shops, create rich-text threads, reply, and see their contributions in their dashboard and profile. Data persists in Supabase and follows owner-based write rules. The existing visual design, routes, palette, typography, and component style remain intact while loading, empty, error, and success states make each flow understandable. No user-facing surface relies on mock data or localStorage as its source of truth.

## Problem

The app is an unfinished prototype: several pages use mock data or localStorage, member actions do not persist, and the auth, database, and user-facing flows are not connected end to end.

## Vision

Coffee lovers can explore an inviting, real directory and encyclopedia, join thoughtful discussions, and see their contributions carried through the whole product. Each public or member flow feels complete and reliable while preserving the visual character already present in the app.

## Out of Scope

- Redesigning the existing visual system, changing route names, or replacing the selected technology stack.
- Adding paid services, auth providers, or major dependencies.
- Deploying, publishing, or pushing this project.
- Changing the meaning of existing tables or columns.

## Constraints

- Preserve Next.js App Router, React, TypeScript, Tailwind, Supabase, Leaflet, Tiptap, and the current route names.
- Keep server components as the default and load browser-only map code only on the client.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; never place credentials or their values in source, examples, logs, or client bundles.
- RLS is enabled for every exposed table; public reads and owner-scoped writes match the route's intended audience.
- Additive database tables and migrations for events, reports, and thread/reply votes are approved; existing table and column meanings stay unchanged.
- Use Bun for install, scripts, and checks.
- Never push or deploy.

## Features

### F1 · Quality gates

Why: Reliable changes pass every named project check.

- [x] **ISC-1:** ESLint passes with zero errors. Falsifier: `bun run lint` exits nonzero.
- [x] **ISC-2:** TypeScript validation passes with zero errors. Falsifier: `bun run typecheck` exits nonzero.
- [x] **ISC-3:** The deterministic unit suite passes without production credentials. Falsifier: `bun run test` exits nonzero when integration credentials are absent.
- [x] **ISC-4:** The optimized production build completes with its standard validation enabled. Falsifier: `bun run build` exits nonzero.

### F2 · Authentication

Why: Members need safe, complete entry into member features.

Reach: `/auth/setup` → Google sign-in ; `/auth/callback` → active session ; `/profile` → member profile

- [ ] **ISC-5:** A completed Google OAuth callback establishes a valid authenticated session. Falsifier: the callback returns without a valid session.
- [ ] **ISC-40:** A first successful Google sign-in creates one profile row for its auth user. Falsifier: the auth user has no profile row or receives duplicate rows.
- [ ] **ISC-6:** Server-side authorization rejects an anonymous member write. Falsifier: an unsigned request persists member-owned data.
- [ ] **ISC-7:** Public browsing remains available to signed-out visitors. Falsifier: a public route redirects to sign-in or requires a session.

### F3 · Database foundation

Why: User-facing persistence needs a reproducible schema, complete seeds, and enforceable access rules.

Reach: Supabase migrations → ordered schema ; seed files → directory and encyclopedia records

- [ ] **ISC-8:** Migrations 001–009 apply in order to an empty disposable Supabase database. Falsifier: any migration exits with an error.
- [ ] **ISC-9:** Each required seed script loads its records after the migrations. Falsifier: a category, shop, or coffee type seed fails to insert.
- [ ] **ISC-10:** Every exposed application table has row-level security enabled. Falsifier: an exposed table reports RLS disabled.
- [ ] **ISC-11:** An authenticated member cannot assign another profile role or mutate another member's row. Falsifier: either unauthorized update persists.

### F4 · Shop directory

Why: Visitors need useful real shop data; members need a reliable way to contribute places.

Reach: `/directory` → search and map ; `/directory/add` → saved shop ; `/shops/[slug]` → saved detail

- [ ] **ISC-12:** Directory search results come from the Supabase shop search query. Falsifier: a displayed result is sourced only from mock data.
- [ ] **ISC-13:** A successful member shop submission creates one persistent shop row. Falsifier: the submitted shop row does not exist in Supabase.
- [ ] **ISC-14:** Anonymous shop submission is rejected by server authorization. Falsifier: an unsigned submission creates a row.

### F5 · Community forum

Why: Members need public discussion whose content and activity persist safely.

Reach: `/forum` → persisted threads ; `/forum/[threadId]` → thread and replies ; post studio → rich-text thread

- [ ] **ISC-15:** Creating a thread persists its rich-text content in Supabase. Falsifier: the thread disappears after reload.
- [ ] **ISC-16:** Creating a reply persists its content against the selected thread. Falsifier: the reply is absent after reload.
- [ ] **ISC-17:** Member voting persists one vote per member on the selected thread or reply. Falsifier: reloading removes the vote or permits duplicate votes.
- [ ] **ISC-18:** Member karma is computed from persisted forum activity. Falsifier: a displayed karma value comes from mock data.
- [ ] **ISC-19:** Event records persist in Supabase after creation. Falsifier: a new event exists only in client state.
- [ ] **ISC-20:** Forum feed data is read from Supabase. Falsifier: the feed does not query persisted rows.
- [ ] **ISC-41:** The directory list renders persisted shop rows. Falsifier: a database shop is absent from the list.
- [ ] **ISC-42:** The directory map displays persisted shop coordinates. Falsifier: a database shop is absent from the map.
- [ ] **ISC-43:** A shop detail route resolves its persisted row by slug. Falsifier: a database shop URL returns not found.
- [ ] **ISC-35:** A report submission creates a persistent moderation report. Falsifier: a report exists only in client state.
- [ ] **ISC-36:** A moderator action updates its persistent report or thread state. Falsifier: the action changes only client state or succeeds for an unauthorized member.

### F6 · Coffee encyclopedia

Why: Public visitors need a complete reference grounded in the coffee-type seeds.

Reach: `/world-of-coffee` → seeded types ; encyclopedia cards → schema fields and local images

- [ ] **ISC-21:** Every seeded coffee type renders from Supabase with its stored descriptive fields. Falsifier: a seeded row is missing or replaced with static mock content.
- [ ] **ISC-22:** Seeded coffee types with a matching local asset resolve to that `public/coffee` image; other rows retain their seeded image URL. Falsifier: a matching local image is missing, or an entry has no usable image URL.

### F7 · Member activity

Why: Members need an accurate view of their contributions.

Reach: `/dashboard` → activity totals ; `/profile` → profile and member activity

- [ ] **ISC-23:** Dashboard activity is scoped to the signed-in member's persisted records. Falsifier: a total is hard-coded or includes another member's activity.
- [ ] **ISC-24:** A member with no activity sees the designed empty state. Falsifier: the empty profile displays demo metrics.

### F8 · Home and site shell

Why: Every visitor needs working paths through a consistent public and member experience.

Reach: `/` → live featured content ; site header → named routes ; theme control → persisted preference

- [ ] **ISC-25:** Homepage featured shops come from persisted records. Falsifier: a displayed shop is static filler.
- [ ] **ISC-26:** Every navigation link reaches its working route. Falsifier: a visible link has a dead destination.
- [ ] **ISC-27:** Theme preference survives reload without a visible theme flash. Falsifier: the selected theme resets or paints the wrong mode before hydration.
- [ ] **ISC-28:** The public page title identifies the site as Cozy Coffee. Falsifier: the page title is absent or names a different product.
- [ ] **ISC-29:** Route captures at 390px/1440px preserve the existing visual design without horizontal overflow. Falsifier: either viewport breaks layout or hides content.
- [ ] **ISC-37:** Homepage latest forum activity comes from persisted records. Falsifier: a displayed discussion is static filler.
- [ ] **ISC-38:** Every visible action control performs its named action. Falsifier: a control has no effect.
- [ ] **ISC-44:** `robots.txt` permits the public routes. Falsifier: a public route is disallowed.
- [ ] **ISC-45:** The sitemap lists each public route. Falsifier: a public route is omitted.
- [ ] **ISC-46:** A browser-resolvable favicon represents the site. Falsifier: the favicon path is missing or returns an error.
- [ ] **ISC-47:** The public page description names the Cozy Coffee community. Falsifier: the description tag is missing.
- [ ] **ISC-48:** Open Graph metadata is present. Falsifier: an Open Graph tag is missing.
- [ ] **ISC-49:** `metadataBase` resolves to the canonical Cozy Coffee site URL. Falsifier: metadata URLs resolve against localhost or the wrong host.
- [ ] **ISC-50:** Twitter card metadata is present. Falsifier: a Twitter card tag is missing.

### F0 · Repository hygiene

Why: Credentials and temporary helpers must not undermine a working product.

- [x] **ISC-30:** The four named temporary scripts are absent from the repo. Falsifier: `tmp-check.js`, `tmp-env.js`, `tmp-migrate.js`, or `tmp-migrate-pooler.js` remains.
- [x] **ISC-31:** `.env.example` lists the Supabase public URL/key and deployment site URL names without values. Falsifier: a required variable name is missing or a value appears in the example.
- [x] **ISC-39:** `.gitignore` excludes `.env*` while allowing `.env.example`. Falsifier: the example is ignored or a real env file is not ignored.
- [ ] **ISC-32:** No credential value appears in tracked files or client bundles. Falsifier: a secret scanner finds a credential value or a client import reaches the service-role key.
- [x] **ISC-33:** Anti: no user-facing route uses mock data or localStorage for persistent product content. Falsifier: a route or component imports a fixture or browser storage as its data source.
- [ ] **ISC-34:** Anti: protected product surfaces match their pre-build baseline. Falsifier: a route, palette, typography, layout, component style, or dependency changes.

## Test Strategy

| isc | type | check | threshold | tool | anchors_to |
|---|---|---|---|---|---|
| ISC-1 | bash | Run the ESLint script | exit 0 | bun run lint | literal |
| ISC-2 | bash | Run the TypeScript script | exit 0 | bun run typecheck | literal |
| ISC-3 | bash | Run the deterministic unit suite without service credentials | exit 0 | bun run test | literal |
| ISC-4 | bash | Run the optimized build | exit 0 | bun run build | literal |
| ISC-5 | manual | Complete Google OAuth against a test provider; inspect the active session | valid session | Interceptor plus Supabase auth probe | literal |
| ISC-6 | manual | Submit an owner-only write without an auth session | HTTP 401 or 403; no row | HTTP request and Supabase query | literal |
| ISC-7 | manual | Open each public route without a session | public page renders | Interceptor | literal |
| ISC-8 | bash | Apply migrations 001–009 in numeric order to a disposable local database | all exit 0 | Supabase CLI | literal |
| ISC-9 | bash | Execute every seed script after migrations | all exit 0; expected rows exist | Supabase CLI and SQL queries | literal |
| ISC-10 | bash | Inspect the RLS catalog state for exposed application tables | every table enabled | SQL catalog query | literal |
| ISC-11 | manual | Attempt profile role escalation and cross-owner update using member session | both denied | Supabase client and SQL query | literal |
| ISC-12 | manual | Search with representative text and filters | rendered results match Supabase query | Interceptor and Supabase query | literal |
| ISC-13 | manual | Submit a shop and query its row | one persisted row | Interceptor plus Supabase query | literal |
| ISC-14 | manual | Submit shop creation while signed out | request denied; no row | HTTP request and Supabase query | literal |
| ISC-15 | manual | Create a rich-text thread then reload it | exact content persists | Interceptor and Supabase query | literal |
| ISC-16 | manual | Reply to a persisted thread then reload it | reply persists on selected thread | Interceptor and Supabase query | literal |
| ISC-17 | manual | Vote as one member then read vote row and reload | one persisted vote | Interceptor and Supabase query | literal |
| ISC-18 | manual | Compare displayed karma to persisted activity | values match | Interceptor and Supabase query | literal |
| ISC-19 | manual | Create an event and reload its route | event persists | Interceptor and Supabase query | literal |
| ISC-20 | manual | Compare forum feed content to persisted rows | rendered content maps to query results | Supabase query and Interceptor | literal |
| ISC-21 | manual | Compare all coffee_types rows to encyclopedia cards | every row represented | Supabase query and Interceptor | literal |
| ISC-22 | manual | Compare the seeded image field and slug-matched local assets to rendered encyclopedia cards | every row has a usable image | Supabase query, filesystem probe, and Interceptor | literal |
| ISC-23 | manual | Compare dashboard values with the signed-in user's rows | exact match | Supabase query and Interceptor | literal |
| ISC-24 | manual | Open profile with a zero-activity test member | empty state shown | Interceptor | literal |
| ISC-25 | manual | Compare homepage featured shops against current Supabase records | content matches records | Supabase query and Interceptor | literal |
| ISC-26 | manual | Open every navigation destination | each route responds | Interceptor | literal |
| ISC-27 | manual | Change theme, reload, and inspect first paint | selected theme with no flash | Interceptor | literal |
| ISC-28 | bash | Inspect the page title | Cozy Coffee title present | Bun source inspection | literal |
| ISC-29 | manual | Inspect primary routes at 390px/1440px against current design | no overflow; existing design retained | Interceptor pixel captures | literal |
| ISC-30 | bash | Check the four temporary script paths | all absent | Bun filesystem probe | literal |
| ISC-31 | bash | Inspect required environment names without values | all names present | rg and env example read | literal |
| ISC-32 | bash | Scan tracked text and client bundles for secret values | no credentials; no service-key client path | secret scanner and rg | literal |
| ISC-33 | bash | Search user-facing sources for fixture/localStorage data paths | zero product data hits | `rg -n "mock-data|forum-mock|coffee-data|localStorage" app components features lib` | literal |
| ISC-34 | manual | Compare changed pages and dependency versions to the pre-build baseline | protected surfaces unchanged | Interceptor and git diff | literal |
| ISC-35 | manual | Submit a report then reload the moderation queue | report persists | Interceptor and Supabase query | literal |
| ISC-36 | manual | Apply moderation action as moderator then retry as member | first succeeds; second denied | Interceptor and Supabase query | literal |
| ISC-37 | manual | Compare homepage latest activity to Supabase records | content matches records | Supabase query and Interceptor | literal |
| ISC-38 | manual | Exercise every visible action control | named action completes | Interceptor | literal |
| ISC-39 | bash | Check ignore behavior for example and real env file names | example allowed; env file ignored | git check-ignore | literal |
| ISC-40 | manual | Complete first-time Google sign-in then query the profile | exactly one profile row | Interceptor plus Supabase query | literal |
| ISC-41 | manual | Open directory list with a known seeded shop | seeded row rendered | Supabase query and Interceptor | literal |
| ISC-42 | manual | Open map at a seeded shop's coordinates | marker rendered at row coordinates | Supabase query and Interceptor | literal |
| ISC-43 | manual | Open seeded shop route by slug | detail fields match the row | Supabase query and Interceptor | literal |
| ISC-44 | bash | Inspect robots response and sitemap reference | allowed routes; sitemap URL present | Bun source and HTTP probe | literal |
| ISC-45 | bash | Fetch sitemap and compare listed routes | all public routes included | HTTP probe | literal |
| ISC-46 | bash | Fetch the configured favicon path | successful image response | HTTP probe | literal |
| ISC-47 | bash | Inspect the page description | description is present | Bun source inspection | literal |
| ISC-48 | bash | Inspect Open Graph and Twitter metadata | both card families present | Bun source inspection | literal |
| ISC-49 | bash | Resolve the canonical site URL with explicit, Vercel production, and local environments | explicit URL wins; Vercel production domain is canonical; local fallback remains localhost | unit test and deployment environment probe | literal |
| ISC-50 | bash | Inspect Twitter social metadata | Twitter card tags present | Bun source inspection | literal |

## Harness

```yaml
surface: web
targets:
  local: http://localhost:3000
launch: bun run dev
ready: curl -sf http://localhost:3000
ready_timeout: 60s
doctor: bun run lint && bun run typecheck && bun run test && bun run build
drive: interceptor
identity: signed-out visitor and authorized test member; no production credentials
seed: apply db/migrations/001-006 then db/seed/*.sql to a disposable local Supabase project
isolation: serial
evidence: ./.harness/evidence
teardown: stop only the dev server started for this run
```

## Decisions

- 2026-12-10: Seeded this draft from the principal's finish-the-build request, README, architecture/roadmap docs, package and TypeScript configuration, route inventory, migrations, seeds, and two recent commits. The acceptance statements are derived from the principal's explicit done criteria; features reflect the specified route surface.
- 2026-12-10: The principal approved the finish plan with “proceed.”
- 2026-12-10: The principal explicitly confirmed the L3/L2 below with “Yes, build to this.” Preserve the existing design and stack.
- 2026-12-10: The principal approved additive migrations for events, reports, and thread/reply voting. Existing table/column meanings remain protected.
- 2026-12-10: ISC-1..ISC-50 are seeded from the request and current repository state; they remain open until their falsifiers pass. No README ambition beyond the community-product description is inferred.
- 2026-12-10: A Supabase PostgreSQL password was found in temporary scripts. Treat it as exposed and rotate it before any live database access. The build will not use it.
- Seed-generated draft. Principles and Learning stay author-driven; revise this ISA as the build clarifies the product.

## Verification

- ISC-1: `bun run lint` exited 0 after JSX entity fixes; commit `4c3bbf3`.
- ISC-2: `bun run typecheck` exited 0 after JSX entity fixes; commit `4c3bbf3`.
- ISC-4: `bun run build` exited 0 after JSX entity fixes; commit `4c3bbf3`.
- ISC-1..4: `bun run lint && bun run typecheck && bun run test && bun run build` exited 0 after environment/test isolation changes; 2 test files and 5 tests passed.
- ISC-30: Bun filesystem probe confirmed all four temporary helpers are absent from the working tree.
- ISC-31: `.env.example` contains the three public Supabase/site URL variable names with empty values.
- ISC-39: `git check-ignore` ignored `.env.local` and allowed `.env.example`.
- Temporary scripts were deleted from the working tree; their credential value remains in earlier Git history and must be rotated before any live database access. No live database was accessed.
- ISC-1..4: `bun run lint && bun run typecheck && bun run test && bun run build` exited 0 after the OAuth callback changes; 3 test files and 8 tests passed.
- ISC-1..4: The same four-command gate exited 0 after migration 007 was added; 3 test files and 8 tests passed. The optimized build generated all 14 routes.
- ISC-8/10/11: Migration execution and database policy probes remain unverified because Docker's local database daemon is unavailable; no live database was accessed.
- ISC-1..4: The four-command gate exited 0 after the shop directory, detail, and submission changes; 3 test files and 8 tests passed. The optimized build generated all 14 routes.
- ISC-12..14/41..43: Shop browser and live-data probes are open. Interceptor verification is deferred: the CLI is absent from PATH, and the required isolation preflight could not start because this Windows environment has no WSL `/bin/bash`.
- ISC-1..4: The four-command gate exited 0 after persisted forum threads, replies, votes, rich text, and events; 4 test files and 12 tests passed. The build generated 15 routes.
- ISC-1..4: The four-command gate exited 0 after persisted moderation reports and moderator queue; 4 test files and 13 tests passed. The build generated 17 routes.
- ISC-35/36: Report submission and moderator action now use persisted Supabase rows and server authorization; end-to-end authorization and reload probes remain open pending local DB/browser verification.
- ISC-1..4: The four-command gate exited 0 after the encyclopedia switched to Supabase `coffee_types`; 4 test files and 13 tests passed. The build generated 17 routes.
- ISC-21/22: Seeded encyclopedia row and image probes remain open; migrations and seeds could not be applied locally, and browser verification is deferred.
- ISC-1..4: The four-command gate exited 0 after dashboard metrics and recent activity switched to owner-filtered Supabase queries; 4 test files and 13 tests passed. The build generated 17 routes.
- ISC-23/24: Dashboard activity scope and zero-activity empty state are implemented; signed-in test-member browser/database probes remain open.
- ISC-1..4: The four-command gate exited 0 after profile counts and saved-shop links switched to member-scoped Supabase records; 4 test files and 13 tests passed. The build generated 17 routes.
- ISC-23/24: Profile activity and empty states now use owner-filtered records; signed-in test-member browser/database probes remain open.
- ISC-1..4: The four-command gate exited 0 after homepage highlights switched to Supabase and the header Search link was wired to the directory; 4 test files and 13 tests passed. The build generated 17 routes.
- ISC-25/37: Homepage queries persisted shop and discussion rows; record matching and the live page remain unverified pending database/browser access.
- ISC-26/38: Header Search now opens the directory. Other visible action controls still require route-by-route browser exercise.
- ISC-1..4: The four-command gate exited 0 after site metadata, crawler routes, favicon, and mobile navigation changes; 4 test files and 13 tests passed. The build generated 18 routes.
- ISC-28/44..50: Metadata and crawler source routes are implemented, but live HTTP output and canonical host remain unverified; `NEXT_PUBLIC_SITE_URL` still needs the real site URL.
- ISC-1..4: The four-command gate exited 0 after unused fixture/localStorage components and demo files were removed; 4 test files and 13 tests passed. The build generated 18 routes.
- ISC-33: Source scan found no mock product data imports; `localStorage` remains only for the theme preference, which is UI state.
- ISC-1..4: The four-command gate exited 0 after adding persisted vote-derived member karma to forum, dashboard, and profile; 4 test files and 13 tests passed. The build generated 18 routes.
- ISC-18: Karma now sums persisted vote values on a member's threads and replies; live signed-in value comparison remains open pending database/browser verification.
- ISC-1..4: The four-command gate exited 0 after the encyclopedia began preferring matching local `public/coffee` images for seeded rows; 4 test files and 13 tests passed. The build generated 18 routes.
- ISC-1..4: The four-command gate exited 0 after adding shop save/review actions; 5 test files and 15 tests passed. The build generated 18 routes.
- ISC-13/14/38: Shop save and review forms now submit through authenticated Supabase owner policies; end-to-end persistence, signed-out denial, and reload probes remain open pending local DB/browser verification.
- ISC-1..4: The four-command gate exited 0 after adding authored shop activity to the profile and removing the unused service-role client; 5 test files and 15 tests passed. The build generated 18 routes.
- ISC-23/24: Profile now includes authored shops alongside threads, replies, karma, and a zero-activity state; test-member database/browser comparison remains open.
- ISC-31: `.env.example` now contains only the three public URL/key/site URL variable names, each blank. `SUPABASE_SERVICE_ROLE_KEY` is no longer needed by application or integration-test code.
- ISC-1..4: The four-command gate exited 0 after adding shop-target reporting and removing misleading pointer affordances; 5 test files and 15 tests passed. The optimized build generated all 22 app/API routes.
- ISC-49: Canonical URL resolution now prioritizes `NEXT_PUBLIC_SITE_URL`, then Vercel's production domain, then its deployment URL, then localhost. Unit tests cover all branches; live Vercel metadata output remains unverified.
- ISC-1..4: After the Vercel URL fallback changes, `bun run lint && bun run typecheck && bun run test && bun run build` exited 0; 6 test files and 18 tests passed. The optimized build generated all 22 app/API routes (18 static pages).
- ISC-28/47/48/50: Source inspection confirmed Cozy Coffee title/description, Open Graph and Twitter metadata in `app/layout.tsx`; the production build compiled those metadata definitions. Browser-rendered metadata remains unverified.

## Verification Phase — 2026-12-10

Verified in this phase: **8/50** — ISC-1, ISC-2, ISC-3, ISC-4, ISC-30, ISC-31, ISC-33, ISC-39. Every other criterion is explicitly unchecked below and remains unverified from this phase.

- ISC-1..4: `bun run lint`, `bun run typecheck`, `bun run test`, and `bun run build` all exited 0. Six unit-test files passed (18 tests); the build generated 22 app/API routes (18 static pages).

- ISC-30: filesystem probe confirmed `tmp-check.js`, `tmp-env.js`, `tmp-migrate.js`, and `tmp-migrate-pooler.js` are absent.

- ISC-31: `.env.example` contains the three required public variable names with blank values. `.env.local` is absent; no value was read.

- ISC-33: fixture/storage scan found no product-data mock paths. Its only `localStorage` hits are `cozy-theme` preference handling in `components/theme/theme-provider.tsx` and `app/layout.tsx`.

- ISC-39: `git check-ignore` confirmed `.env.local` is ignored and `.env.example` is not ignored.

- ISC-32 remains unverified: the full-tree scan matched only this ISA's documented variable/incident text; a credential-value pattern scan found no match in current code or `.next` build output. The exposed PostgreSQL password still exists in historical versions of `tmp-migrate.js` and `tmp-migrate-pooler.js`.

- Database verification is blocked: Docker Desktop and `com.docker.service` are absent, and the Docker engine pipe is unavailable. `.env.local` is absent. The opt-in `bun run test:integration` result was **1 skipped**, not a pass; no database connection or credential value was used.

- Browser journeys are **manual — unverified**. The Interceptor CLI is absent. LifeOS Verification requires Interceptor and prohibits Playwright, so the requested Playwright fallback was not used.

### Manual — unverified checklist

1. Signed out, open home, directory, a seeded shop detail, World of Coffee, the forum, and a thread; compare each surface to local Supabase records.

2. Configure Google OAuth and Supabase redirect allowlists; complete consent, callback, profile creation, and signed-out redirects for `/dashboard`, `/profile`, and `/directory/add`.

3. As a test member, add a shop; verify its directory row, map marker, and detail page after refresh. Save a shop and submit a review; verify both on profile/dashboard and shop detail.

4. Create a rich-text thread, reply, vote up and down, and report a post. Refresh each route and verify persisted counts, karma, and moderator visibility.

5. Compare dashboard/profile threads, shops, saves, and karma with that member's database rows; verify a new member's empty state.

6. Exercise every header link and theme toggle; inspect 390px layout and map; verify rendered title, description, Open Graph/Twitter tags, `/sitemap.xml`, and `/robots.txt`.

7. During journeys 1–6, check browser console and network; record any uncaught error or failed Supabase request.

## Articulation Log

### 2026-12-10 11:05 · restate

L3 presented: Cozy Coffee gives coffee lovers a trustworthy, warm community where public discovery and signed-in contributions work end to end from real Supabase data.
L2 presented:
- Signed-out visitors browse seeded shops, coffee types, and public discussions.
- Signed-in members manage profiles, contribute shops/forums, and see activity reflected.
- Supabase owns persistence, OAuth, and owner-scoped access.
- Existing design, accessibility, responsive behavior, and checks hold.
Q: Is this the right target? → A: “Yes, build to this.”
