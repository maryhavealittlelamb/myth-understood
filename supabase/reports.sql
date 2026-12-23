-- Run once in the Supabase SQL Editor (safe to run again).
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  myth text not null,
  entry_id text not null,
  reason text not null check (length(trim(reason)) between 10 and 1000),
  reporter uuid not null default auth.uid() references auth.users on delete cascade,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;

drop policy if exists "send" on public.reports;
create policy "send" on public.reports for insert to authenticated
  with check (reporter = auth.uid() and status = 'open');
drop policy if exists "moderators read" on public.reports;
create policy "moderators read" on public.reports for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'moderator'));
drop policy if exists "moderators resolve" on public.reports;
create policy "moderators resolve" on public.reports for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'moderator'));

revoke all on public.reports from anon, authenticated;
grant select, insert on public.reports to authenticated;
grant update (status) on public.reports to authenticated;
