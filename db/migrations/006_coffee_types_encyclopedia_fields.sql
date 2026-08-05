-- Migration: Extend coffee_types table with richer encyclopedia fields
-- Run this after migration 004 (which created the base coffee_types table)

alter table public.coffee_types
  add column if not exists category text not null default 'beverage'
    check (category in ('species', 'cultivar', 'beverage')),
  add column if not exists origin text,
  add column if not exists flavor_notes text[] not null default '{}',
  add column if not exists caffeine_level text not null default 'medium'
    check (caffeine_level in ('low', 'medium', 'high', 'very-high')),
  add column if not exists acidity text not null default 'medium'
    check (acidity in ('low', 'medium', 'high', 'very-high')),
  add column if not exists preparation text,
  add column if not exists origin_short text;

-- Index for category filtering
create index if not exists coffee_types_category_idx on public.coffee_types (category);
