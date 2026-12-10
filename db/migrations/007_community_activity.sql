-- Add durable forum activity and protect profile roles from member updates.

revoke update on public.profiles from public, anon, authenticated;
grant update (username, display_name, avatar_url, locale, home_city, bio)
  on public.profiles to authenticated;

create or replace function public.has_forum_moderation_role()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('moderator', 'admin')
  );
$$;

revoke all on function public.has_forum_moderation_role() from public, anon;
grant execute on function public.has_forum_moderation_role() to authenticated;

create table public.forum_events (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 4 and 140),
  description text not null default '' check (char_length(description) <= 3000),
  event_type text not null check (event_type in ('cupping', 'ama', 'brew-along', 'workshop')),
  starts_at timestamptz not null,
  location text,
  is_online boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index forum_events_starts_at_idx on public.forum_events (starts_at);
alter table public.forum_events enable row level security;

create policy "Forum events are visible"
  on public.forum_events for select to anon, authenticated
  using (true);

create policy "Members create their own forum events"
  on public.forum_events for insert to authenticated
  with check ((select auth.uid()) = creator_id);

create policy "Members update their own forum events"
  on public.forum_events for update to authenticated
  using ((select auth.uid()) = creator_id)
  with check ((select auth.uid()) = creator_id);

create policy "Members delete their own forum events"
  on public.forum_events for delete to authenticated
  using ((select auth.uid()) = creator_id);

create table public.forum_event_rsvps (
  event_id uuid not null references public.forum_events(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, profile_id)
);

alter table public.forum_event_rsvps enable row level security;

create policy "Event RSVPs are visible"
  on public.forum_event_rsvps for select to anon, authenticated
  using (true);

create policy "Members manage their own event RSVPs"
  on public.forum_event_rsvps for all to authenticated
  using ((select auth.uid()) = profile_id)
  with check ((select auth.uid()) = profile_id);

create table public.moderation_reports (
  id uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('thread', 'reply', 'shop', 'profile')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 80),
  details text not null default '' check (char_length(details) <= 3000),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index moderation_reports_status_created_idx on public.moderation_reports (status, created_at desc);
alter table public.moderation_reports enable row level security;

create policy "Reporters and moderators can read reports"
  on public.moderation_reports for select to authenticated
  using ((select auth.uid()) = reporter_id or (select public.has_forum_moderation_role()));

create policy "Members create their own reports"
  on public.moderation_reports for insert to authenticated
  with check ((select auth.uid()) = reporter_id and status = 'open' and reviewed_by is null and reviewed_at is null);

create policy "Moderators update reports"
  on public.moderation_reports for update to authenticated
  using ((select public.has_forum_moderation_role()))
  with check ((select public.has_forum_moderation_role()));

create table public.forum_thread_votes (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  thread_id uuid not null references public.forum_threads(id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (profile_id, thread_id)
);

create table public.forum_reply_votes (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  reply_id uuid not null references public.forum_replies(id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (profile_id, reply_id)
);

create index forum_thread_votes_thread_idx on public.forum_thread_votes (thread_id);
create index forum_reply_votes_reply_idx on public.forum_reply_votes (reply_id);

alter table public.forum_thread_votes enable row level security;
alter table public.forum_reply_votes enable row level security;

create policy "Thread votes are visible"
  on public.forum_thread_votes for select to anon, authenticated
  using (true);

create policy "Members manage their own thread votes"
  on public.forum_thread_votes for all to authenticated
  using ((select auth.uid()) = profile_id)
  with check ((select auth.uid()) = profile_id);

create policy "Reply votes are visible"
  on public.forum_reply_votes for select to anon, authenticated
  using (true);

create policy "Members manage their own reply votes"
  on public.forum_reply_votes for all to authenticated
  using ((select auth.uid()) = profile_id)
  with check ((select auth.uid()) = profile_id);
