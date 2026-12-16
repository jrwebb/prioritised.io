-- Limits for "Suggest some with Claude" in Siftr. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Keeps only who used it and when, never what they wrote. Rows go when the account is deleted.
create table if not exists public.ai_use (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tool text not null check (tool in ('siftr', 'spottr')),
  at timestamptz not null default now()
);
create index if not exists ai_use_user_at on public.ai_use (user_id, at);
create index if not exists ai_use_at on public.ai_use (at);
alter table public.ai_use enable row level security;
revoke all on public.ai_use from anon, authenticated;

-- Called by the even-overs function with the visitor's own sign-in token.
-- Records one use and says how many are left, or why not: 'auth', 'day', 'month' or 'site'.
-- Days and months follow UK time. Limits: 5 a day and 20 a month each, 500 a month across the site.
create or replace function public.ai_use_allow(p_tool text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  day_start timestamptz := date_trunc('day', now() at time zone 'Europe/London') at time zone 'Europe/London';
  month_start timestamptz := date_trunc('month', now() at time zone 'Europe/London') at time zone 'Europe/London';
  n_day int; n_month int; n_site int;
begin
  if uid is null then return jsonb_build_object('status', 'auth'); end if;
  -- One at a time per person, so a double click can't slip past the limit
  perform pg_advisory_xact_lock(hashtext(uid::text));
  select count(*) into n_day from ai_use where user_id = uid and at >= day_start;
  select count(*) into n_month from ai_use where user_id = uid and at >= month_start;
  select count(*) into n_site from ai_use where at >= month_start;
  if n_site >= 500 then return jsonb_build_object('status', 'site'); end if;
  if n_month >= 20 then return jsonb_build_object('status', 'month'); end if;
  if n_day >= 5 then return jsonb_build_object('status', 'day'); end if;
  insert into ai_use (user_id, tool) values (uid, p_tool);
  return jsonb_build_object('status', 'ok', 'day_left', 4 - n_day, 'month_left', 19 - n_month);
end;
$$;

-- Gives a use back when Claude couldn't answer, so a failure doesn't cost the person one.
create or replace function public.ai_use_refund()
returns void
language sql
security definer
set search_path = public
as $$
  delete from ai_use where id = (
    select id from ai_use where user_id = auth.uid() and at > now() - interval '5 minutes' order by at desc limit 1
  );
$$;

revoke all on function public.ai_use_allow(text) from public;
revoke all on function public.ai_use_refund() from public;
grant execute on function public.ai_use_allow(text) to authenticated;
grant execute on function public.ai_use_refund() to authenticated;
