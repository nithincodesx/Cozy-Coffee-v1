-- Migration 005: Add manual upload fields to coffee_shops table
-- Adds: is_open (boolean), provisional_rating (numeric), direct image_url (text)

alter table public.coffee_shops
  add column if not exists is_open boolean not null default true,
  add column if not exists provisional_rating numeric(3,2) check (provisional_rating between 0 and 5),
  add column if not exists direct_image_url text;
