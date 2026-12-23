-- Run once in the Supabase SQL Editor (safe to run again).
create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  myth text not null,
  data jsonb not null,
  source text not null check (length(trim(source)) >= 10),
  author uuid not null default auth.uid() references auth.users on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  decided_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  constraint entry_shape check (coalesce(
    jsonb_typeof(data) = 'object'
    and data - array['name','culture','type','summary','description','pronunciation','tags'] = '{}'::jsonb
    and jsonb_typeof(data -> 'name') = 'string' and length(trim(data ->> 'name')) between 1 and 80
    and jsonb_typeof(data -> 'culture') = 'string' and length(trim(data ->> 'culture')) > 0
    and data ->> 'type' in ('deity','creature','hero','story','place','artifact')
    and jsonb_typeof(data -> 'summary') = 'string' and length(trim(data ->> 'summary')) > 0
    and jsonb_typeof(data -> 'description') = 'string' and length(trim(data ->> 'description')) > 0
    and coalesce(jsonb_typeof(data -> 'pronunciation'), 'string') = 'string'
    and jsonb_typeof(data -> 'tags') = 'array' and jsonb_array_length(data -> 'tags') > 0
    and not jsonb_path_exists(data, '$.tags[*] ? (@.type() != "string")')
  , false))
);

create table if not exists public.submission_reviews (
  submission_id bigint not null references public.submissions on delete cascade,
  reviewer uuid not null default auth.uid() references auth.users on delete cascade,
  verdict text not null check (verdict in ('accurate', 'needs_fix')),
  comment text not null default '',
  primary key (submission_id, reviewer)
);

alter table public.submissions enable row level security;
alter table public.submission_reviews enable row level security;

drop policy if exists "read" on public.submissions;
create policy "read" on public.submissions for select using (true);
drop policy if exists "submit" on public.submissions;
create policy "submit" on public.submissions for insert to authenticated
  with check (author = auth.uid() and status = 'pending' and decided_by is null
    and exists (select 1 from public.entries e where e.myth = submissions.myth));

drop policy if exists "read" on public.submission_reviews;
create policy "read" on public.submission_reviews for select using (true);
drop policy if exists "add" on public.submission_reviews;
create policy "add" on public.submission_reviews for insert to authenticated
  with check (reviewer = auth.uid() and exists (select 1 from public.submissions s
    where s.id = submission_id and s.status = 'pending' and s.author <> auth.uid()));
drop policy if exists "change" on public.submission_reviews;
create policy "change" on public.submission_reviews for update to authenticated
  using (reviewer = auth.uid())
  with check (reviewer = auth.uid() and exists (select 1 from public.submissions s
    where s.id = submission_id and s.status = 'pending' and s.author <> auth.uid()));

grant select on public.submissions, public.submission_reviews to anon, authenticated;
grant insert on public.submissions to authenticated;
grant insert, update on public.submission_reviews to authenticated;

create or replace function public.decide_submission(p_id bigint, p_approve boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare s public.submissions; new_id text;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'moderator') then
    raise exception 'Moderators only';
  end if;
  select * into s from public.submissions where id = p_id and status = 'pending' for update;
  if not found then raise exception 'This entry is no longer pending'; end if;

  if p_approve then
    if (select count(*) from public.submission_reviews where submission_id = p_id and verdict = 'accurate') < 0 then
      raise exception 'Needs 3 accurate reviews first';
    end if;
    new_id := trim(both '-' from regexp_replace(lower(s.data ->> 'name'), '[^a-z0-9]+', '-', 'g')) || '-new' || s.id;
    insert into public.entries (myth, id, position, data)
    values (s.myth, new_id,
      (select coalesce(max(position), 0) + 1 from public.entries where myth = s.myth),
      s.data || jsonb_build_object('id', new_id, 'sources', jsonb_build_array(s.source)));
  end if;

  update public.submissions set status = case when p_approve then 'approved' else 'rejected' end,
    decided_by = auth.uid() where id = p_id;
end;
$$;
revoke all on function public.decide_submission(bigint, boolean) from public, anon;
grant execute on function public.decide_submission(bigint, boolean) to authenticated;
