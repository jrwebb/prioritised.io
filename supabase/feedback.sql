-- Rate limit for the feedback function. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Keeps only a daily-changing hash of the sender's IP address and a time, deleted after a day.
create table if not exists public.feedback_rate (
  id bigint generated always as identity primary key,
  who text not null,
  at timestamptz not null default now()
);
alter table public.feedback_rate enable row level security;
revoke all on public.feedback_rate from anon, authenticated;

-- Returns true and records the send if this sender is under 5 an hour and the site is under 200 a day.
create or replace function public.feedback_allow(p_who text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare n_who int; n_all int;
begin
  delete from public.feedback_rate where at < now() - interval '1 day';
  select count(*) into n_who from public.feedback_rate where who = p_who and at > now() - interval '1 hour';
  select count(*) into n_all from public.feedback_rate;
  if n_who >= 5 or n_all >= 200 then return false; end if;
  insert into public.feedback_rate (who) values (p_who);
  return true;
end;
$$;
revoke all on function public.feedback_allow(text) from public;
grant execute on function public.feedback_allow(text) to anon;
