create extension if not exists "uuid-ossp";
create extension if not exists postgis;
create extension if not exists pg_trgm;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null,
  avatar_url text,
  locale text not null default 'en',
  home_city text,
  role text not null default 'member' check (role in ('member', 'moderator', 'admin', 'merchant')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.coffee_shops (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null,
  description text,
  address text not null,
  city text not null,
  region text,
  country text not null,
  location geography(point, 4326) not null,
  price_level int check (price_level between 1 and 4),
  wifi_score numeric(3,2) check (wifi_score between 0 and 5),
  power_outlets_score numeric(3,2) check (power_outlets_score between 0 and 5),
  noise_level text check (noise_level in ('quiet', 'moderate', 'lively')),
  accessibility_notes text,
  verified_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shop_photos (
  id uuid primary key default uuid_generate_v4(),
  shop_id uuid not null references public.coffee_shops(id) on delete cascade,
  storage_path text not null,
  alt_text text not null,
  width int not null,
  height int not null,
  blurhash text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.shop_reviews (
  id uuid primary key default uuid_generate_v4(),
  shop_id uuid not null references public.coffee_shops(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null check (length(body) <= 5000),
  visit_type text check (visit_type in ('solo', 'work', 'friends', 'date', 'takeaway')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (shop_id, author_id)
);

create table public.forum_categories (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null,
  description text,
  sort_order int not null default 0
);

create table public.forum_threads (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.forum_categories(id),
  parent_thread_id uuid references public.forum_threads(id),
  title text not null check (length(title) between 8 and 140),
  body jsonb not null,
  is_locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.forum_replies (
  id uuid primary key default uuid_generate_v4(),
  thread_id uuid not null references public.forum_threads(id) on delete cascade,
  parent_reply_id uuid references public.forum_replies(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.saved_shops (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  shop_id uuid not null references public.coffee_shops(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, shop_id)
);

create table public.engagement_events (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null,
  entity_type text not null,
  entity_id uuid not null,
  created_at timestamptz not null default now()
);

create table public.localization_strings (
  id uuid primary key default uuid_generate_v4(),
  namespace text not null,
  key text not null,
  locale text not null,
  value text not null,
  updated_at timestamptz not null default now(),
  unique (namespace, key, locale)
);

create table public.products (
  id uuid primary key default uuid_generate_v4(),
  shop_id uuid references public.coffee_shops(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  price_cents int not null check (price_cents >= 0),
  currency char(3) not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  unique (shop_id, slug)
);
