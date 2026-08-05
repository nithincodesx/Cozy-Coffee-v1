alter table public.profiles add column if not exists bio text check (char_length(bio) <= 500);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
begin
  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'user_name', split_part(new.email, '@', 1), 'coffee_member'), '[^a-z0-9_]', '_', 'g'));
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    left(base_username, 22) || '_' || substr(replace(new.id::text, '-', ''), 1, 7),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', 'Coffee member'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  title text not null check (char_length(title) between 8 and 140),
  content jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  category text not null check (char_length(category) between 2 and 64),
  upvote_count integer not null default 0 check (upvote_count >= 0),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts(id) on delete cascade,
  content jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.votes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.coffee_types (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null unique,
  image_url text,
  description text not null check (char_length(description) <= 2000),
  brewing_method text not null,
  created_at timestamptz not null default now()
);

create index if not exists posts_feed_idx on public.posts (created_at desc);
create index if not exists comments_post_parent_idx on public.comments (post_id, parent_id, created_at);

alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.votes enable row level security;
alter table public.coffee_types enable row level security;

create policy "Posts are visible" on public.posts for select to anon, authenticated using (true);
create policy "Members create posts" on public.posts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Members update their posts" on public.posts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Comments are visible" on public.comments for select to anon, authenticated using (true);
create policy "Members create comments" on public.comments for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Members update comments" on public.comments for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Members manage their votes" on public.votes for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Coffee types are visible" on public.coffee_types for select to anon, authenticated using (true);

alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.comments;
