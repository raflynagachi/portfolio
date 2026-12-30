-- Only the Go functions in api/ use this database, with the secret key (the service_role role).
-- Browsers never reach it: row level security is on without a policy, and nobody else may run the functions.

create table public.thumbs_up (
  -- "project/<id>" or "post/<slug>"
  subject text not null check (length(subject) <= 120),
  -- a random id the visitor's browser made up
  visitor uuid not null,
  given_at timestamptz not null default now(),
  primary key (subject, visitor)
);

-- Who did what lately, to stop floods. `ip` is scrambled, and rows are deleted after a day.
create table public.attempts (
  kind text not null,
  ip text not null,
  at timestamptz not null default now()
);
create index attempts_lookup on public.attempts (kind, ip, at);

alter table public.thumbs_up enable row level security;
alter table public.attempts enable row level security;
revoke all on public.thumbs_up, public.attempts from anon, authenticated;
grant select, insert, delete on public.thumbs_up, public.attempts to service_role;

-- Counts one attempt. False when this address already made `max_per_hour` in the last hour.
create function public.allow_attempt(kind text, ip text, max_per_hour int) returns boolean
language plpgsql set search_path = '' as $$
begin
  -- One at a time per address, so requests sent together can't all slip through.
  perform pg_advisory_xact_lock(hashtextextended(allow_attempt.kind || allow_attempt.ip, 0));
  if (
    select count(*) from public.attempts a
    where a.kind = allow_attempt.kind and a.ip = allow_attempt.ip and a.at > now() - interval '1 hour'
  ) >= max_per_hour then
    return false;
  end if;
  insert into public.attempts (kind, ip) values (allow_attempt.kind, allow_attempt.ip);
  return true;
end $$;

-- Gives a thumbs up or takes it back. Returns the new count, or null when there were too many attempts.
create function public.set_thumbs_up(subject text, visitor uuid, given boolean, ip text) returns bigint
language plpgsql set search_path = '' as $$
begin
  if not public.allow_attempt('thumbs-up', set_thumbs_up.ip, 30) then
    return null;
  end if;
  if given then
    insert into public.thumbs_up (subject, visitor)
    values (set_thumbs_up.subject, set_thumbs_up.visitor)
    on conflict do nothing;
  else
    delete from public.thumbs_up t
    where t.subject = set_thumbs_up.subject and t.visitor = set_thumbs_up.visitor;
  end if;
  return (select count(*) from public.thumbs_up t where t.subject = set_thumbs_up.subject);
end $$;

create function public.count_thumbs_up(subjects text[]) returns table (subject text, count bigint)
language sql stable set search_path = '' as $$
  select t.subject, count(*) from public.thumbs_up t where t.subject = any (subjects) group by t.subject
$$;

-- Runs once a day.
create function public.clean_up() returns void
language sql set search_path = '' as $$
  delete from public.attempts where at < now() - interval '1 day'
$$;

revoke execute on function
  public.allow_attempt(text, text, int),
  public.set_thumbs_up(text, uuid, boolean, text),
  public.count_thumbs_up(text[]),
  public.clean_up()
from public, anon, authenticated;
grant execute on function
  public.allow_attempt(text, text, int),
  public.set_thumbs_up(text, uuid, boolean, text),
  public.count_thumbs_up(text[]),
  public.clean_up()
to service_role;
