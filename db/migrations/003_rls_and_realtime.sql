alter table public.profiles enable row level security;
alter table public.coffee_shops enable row level security;
alter table public.shop_photos enable row level security;
alter table public.shop_reviews enable row level security;
alter table public.forum_categories enable row level security;
alter table public.forum_threads enable row level security;
alter table public.forum_replies enable row level security;
alter table public.saved_shops enable row level security;
alter table public.engagement_events enable row level security;
alter table public.localization_strings enable row level security;
alter table public.products enable row level security;

create policy "Profiles are visible to everyone"
on public.profiles for select
to anon, authenticated
using (true);

create policy "Members update their own profile"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Shops are visible to everyone"
on public.coffee_shops for select
to anon, authenticated
using (true);

create policy "Authenticated members can suggest shops"
on public.coffee_shops for insert
to authenticated
with check ((select auth.uid()) = created_by);

create policy "Shop photos are visible"
on public.shop_photos for select
to anon, authenticated
using (true);

create policy "Reviews are visible"
on public.shop_reviews for select
to anon, authenticated
using (true);

create policy "Members manage their own reviews"
on public.shop_reviews for all
to authenticated
using ((select auth.uid()) = author_id)
with check ((select auth.uid()) = author_id);

create policy "Forum categories are visible"
on public.forum_categories for select
to anon, authenticated
using (true);

create policy "Threads are visible"
on public.forum_threads for select
to anon, authenticated
using (true);

create policy "Members create threads"
on public.forum_threads for insert
to authenticated
with check ((select auth.uid()) = author_id);

create policy "Replies are visible"
on public.forum_replies for select
to anon, authenticated
using (true);

create policy "Members create replies"
on public.forum_replies for insert
to authenticated
with check ((select auth.uid()) = author_id);

create policy "Members manage saved shops"
on public.saved_shops for all
to authenticated
using ((select auth.uid()) = profile_id)
with check ((select auth.uid()) = profile_id);

create policy "Members see their own engagement"
on public.engagement_events for select
to authenticated
using ((select auth.uid()) = profile_id);

do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'forum_threads'
  ) then
    alter publication supabase_realtime add table public.forum_threads;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'forum_replies'
  ) then
    alter publication supabase_realtime add table public.forum_replies;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'engagement_events'
  ) then
    alter publication supabase_realtime add table public.engagement_events;
  end if;
end
$$;
