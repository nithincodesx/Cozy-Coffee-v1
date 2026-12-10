-- Authenticated direct API writes must honor the same locked-thread rule as the app route.
drop policy if exists "Members create threads" on public.forum_threads;
create policy "Members create threads"
  on public.forum_threads for insert to authenticated
  with check (
    (select auth.uid()) = author_id
    and pg_column_size(body) <= 100000
  );

drop policy if exists "Members create replies" on public.forum_replies;

create policy "Members create replies"
  on public.forum_replies for insert to authenticated
  with check (
    (select auth.uid()) = author_id
    and pg_column_size(body) <= 100000
    and exists (
      select 1
      from public.forum_threads t
      where t.id = forum_replies.thread_id
        and not t.is_locked
    )
  );
