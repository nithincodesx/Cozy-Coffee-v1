# Data Plan

## Context provenance
- `Cozy Coffee rebuild and finish this . full permission 3D  community friendly site . build it like that . also add as many cafes u can find add to it . especially ernakulam and thrissur distrcit  okay .` (verbatim build request; defines scope: finished V1, 3D, community features, maximum real cafes with Ernakulam + Thrissur priority)
- Parent conversation: Cozy Coffee was listed as never V1-finished/dormant; user gave full permission to rebuild/finish it. No prior cafe list, favorites, or reviews were supplied, so community data starts empty and is user-created in the UI.

## Tested sources
### Meta places graph via local-search CLI (discovery)
**Used by**: build-time cafe dataset embedded in server seed data; `populateCafes` post-submit action inserts it once (insert-or-ignore by place_id)
**Test command**: `/opt/hatch/bin/local-search --search-type discovery --query "cafe coffee shop" --query "specialty coffee cafe" --query "bakery cafe" --location "Ernakulam, Kerala" --limit 40` (and same for Thrissur; single-query variants for Fort Kochi and Kakkanad)
**Sample output**: Ernakulam 30 results (Tumm Yumm, Starbucks Vennala, Cafe Parakkad, Cafe Cochin, Flutter cafe...), Thrissur 30 (Coffee Bench, Wimbis Coffee House, JJ's Coffee Corner...), Fort Kochi 20 (Qissa Café, Le French Bakery, Coastal brew cafe...), Kakkanad 20 (Third Wave Coffee, Wild Buff's Coffee, Cafe Coffee Day Infopark...). Each record: name, place_id, latitude/longitude, address{street_address,locality,region,postal_code}, phone_number, place_description with hours.
**Processing**: In build, run additional discovery searches for sub-areas (Edappally, Aluva, Angamaly/Perumbavoor side, Mattancherry, Thrissur town areas) to maximize count; dedupe by place_id; assign district (Ernakulam/Thrissur) by search area + locality; keep name/address/coords/phone; drop records with no name or coords. Target 70-100 real cafes. Save raw payload to client/src/research/places.json (build-time only, not imported).

### Meta places details CLI
**Used by**: enriching seeded cafes with rating, price level, opening hours, closure flags, and photos
**Test command**: `/opt/hatch/bin/places details 532327899002965 757093895609676 5391555237629827 --summary --motivation "cozy community cafe discovery Ernakulam Thrissur" --product-source IG --product-source FB`
**Sample output**: Qissa Café rating avg 4.69 (99 ratings), price_level 3, opening_hours per weekday; Starbucks/Coffee Bench rating null (kept as unknown, never invented). Full-details probe for Qissa (`--num-gallery-media 3 --num-quotes 2`) returned gallery/quotes/special_photos with signed CDN media URLs.
**Processing**: Batch details --summary for all seeded place_ids (retry failures one at a time); exclude is_permanently_closed; store rating/hours/price only when returned. For top-rated cafes, fetch full details and download one real photo each at build time into client/src/assets/ (convert AVIF to JPEG; verify format/size), render owned copies only — never hotlink signed CDN URLs. Cafes without a verified photo get a designed typographic tile, not a stock/generated stand-in.

### Interactive map (Meta MapViewer)
**Used by**: client map section with cafe pins synced to list selection; static-map fallback image fetched at build time via maps-recipes static URL script and stored in client/src/assets/
**Test command**: read /opt/muse/assets/artifacts/references/maps.md + maps-recipes.md (MapViewer from @hatch/space-sdk/map for TypeScript Spaces; static fallback required)
**Sample output**: coordinates verified present on every discovery record above (e.g. Qissa Café 9.96736109, 76.24447992)
**Processing**: pins from stored lat/lng only; directions links via navigation helper pattern (name + locality, target _blank); attribution left intact.

## Web-search sources
None planned; places graph is authoritative for names/coords/hours/ratings per maps guidance. No invented descriptions, prices, or ratings.

## Agent-task sources
None; no runtime fetching. Cafe dataset is a build-time researched snapshot seeded once; community content (reviews, favorites, meetups, cafe suggestions) is created by users in the UI and stored in ctx.db.

## Long-term data behavior
- **Refresh policy**: No schedule. Cafe facts are a dated snapshot (shown as hours as returned, open-now computed client-side in Asia/Kolkata from stored hours). populateCafes is idempotent insert-or-ignore so re-runs never wipe community data or user edits.
- **Growth**: Community tables grow via UI: reviews (per cafe), favorites/saved, meetups with RSVPs, cafe suggestions (name/area/district/note) shown in a community board.
- **Ordering**: Cafes default by rating (rated first) then name; filters for district, search text, open-now, saved-only; sort by rating/name.
- **Time semantics**: Opening hours stored as returned (HHMM per weekday, Asia/Kolkata); open-now computed in IST regardless of viewer timezone. Meetup dates stored as user-picked local date/time strings.

## Rejected approaches
- **Tried**: relying on discovery results alone
  **Why rejected**: no ratings/closure flags; details --summary probe showed those fields and null-rating handling needed.
- **Tried**: hotlinking gallery photo URLs from details payload
  **Why rejected**: signed CDN URLs expire/401 from published origin; bytes must be owned at build time.
- **Tried**: generic cream cafe template with stock imagery
  **Why rejected**: user asked 3D + community; hero is a real three.js scene (three + @types/three via add_dependencies per web3d reference) and imagery is real place photos or honest typographic tiles.

## Publish image check fix (2026-12-26)
Public sharing was blocked by the image content check. Reviewed all 68 cafe photos on contact sheets; removed 16 that showed identifiable people (including two with children), a visible phone number, painted/carved human figures, or background diners. Those cafes now render the typographic name tile. 52 verified real cafe photos remain; no fake/stock replacements added.

## Photos by link + daily Google refresh (2026-12-26 edit)
User asked to connect photos by link (preview-style) so the GitHub branch is
complete via text-only push, updated cafe pics flow in automatically, no broken
images ever, and daily updates from Google.

**Why not hotlink the original image URLs:** tested
`/opt/hatch/bin/places details 757093895609676 --num-gallery-media 3` — every
gallery `media_url`/`thumbnail_url` is a signed Meta CDN link
(`scontent*.cdninstagram.com` / `*.xx.fbcdn.net`, `oe`/`oh` signature params).
The sampled link's `oe` expiry decoded to 2026-12-28 (~1.5 days). Hotlinking
those would break every photo within days and fail publish checks. The stable
links are the cafe's place pages (Instagram explore-location / Facebook page /
Google Maps place URL), stored per photo as `photoSourceUrl` and shown as
"Photo source" in the cafe detail.

**Implemented instead (same user-visible outcome, durable):**
- No bundled image files: the 52 verified photos live as text seed data
  (`server/src/cafe-photos-data-1..6.ts`, ~1 MB each, GitHub-text-pushable).
  `populateCafePhotos` (post-submit, idempotent, never overwrites a refreshed
  photo) decodes them into owned blob storage (`cafe_photos` table); the site
  loads every photo by link (blob URL via `listCafes.photoUrl`).
- Fallback chain in `CafeImage`: cafe's own photo link → universal default
  photo (Wild Buff's Coffee lattes, placeId 1211350676803069 — real, verified,
  no people/branding, also link-loaded, marked "own photo soon") → soft name
  tile. `onError` advances the chain; a broken image never renders.
- Daily Google refresh: `refreshCafesFromGoogle` (owner/schedule/refresh-task
  only) picks the 24 stalest cafes (photo cafes first at equal staleness) and
  spawns an agent task that checks Google Maps/Search for the same cafe,
  downloads the latest real photo (no identifiable people/children/phone
  numbers — publish-blocked photos stay out), and saves via `saveCafePhoto`
  ($file upload into owned blobs, stable Google Maps `sourceUrl`) plus
  `updateCafeInfo` for verified rating/phone/hours changes, finishing with
  `recordGoogleRefresh` (freshness label in footer). Manual button in footer;
  daily schedule to be registered after this edit. Rotating 24/day covers all
  594 cafes roughly monthly, visible-photo cafes first.
- 52 photos remote/link-loaded, 542 cafes show the default fallback (marked),
  0 broken-image states. 47/52 seed photos carry a stable source-page link
  (from places.json links); 5 had none returned.
