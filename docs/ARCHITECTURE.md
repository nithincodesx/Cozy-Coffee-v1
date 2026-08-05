# Architecture

## Runtime Model

Public discovery pages use Server Components and static or ISR rendering. Authenticated member
surfaces use server-side session checks and dynamic rendering. Expensive client-only code, such as
maps and rich-text editing, should be dynamically imported at the route segment that needs it.

## Performance Budget

- Lighthouse target: 95+ for Performance, Accessibility, Best Practices, and SEO.
- Initial JavaScript: keep public pages below 170 KB compressed.
- API target: sub-200 ms p95 for cached reads and indexed geospatial searches.
- Images: AVIF/WebP, explicit dimensions, blur placeholders, lazy loading below the fold.
- Caching: ISR for shop detail pages, short-lived CDN cache for search, no public cache for dashboards.

## Database Strategy

Supabase Postgres is the source of truth. PostGIS supports directory search and future map
clustering. RLS is mandatory on every exposed table. Forum and engagement tables are included in
the realtime publication.

## Future Modules

- Commerce: `products` already relates to coffee shops.
- Localization: `localization_strings` supports runtime content translation.
- Search: start with Postgres, then add Meilisearch or Typesense once query volume requires it.
- Moderation: add reports, audit logs, trust scores, and background classifiers.
