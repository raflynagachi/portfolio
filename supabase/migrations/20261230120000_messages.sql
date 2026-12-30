-- Messages sent from /say-hi. Naga reads them by email; this is the copy, kept for 12 months.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 100),
  email text not null check (length(email) between 3 and 254),
  body text not null check (length(body) between 1 and 5000),
  received_at timestamptz not null default now(),
  -- Empty until the email went out; the daily job tries those again.
  emailed_at timestamptz
);

alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select, insert, update, delete on public.messages to service_role;

-- Returns the new message's id, or null when there were too many attempts.
create function public.save_message(name text, email text, body text, ip text) returns uuid
language plpgsql set search_path = '' as $$
declare
  new_id uuid;
begin
  if not public.allow_attempt('message', save_message.ip, 3) then
    return null;
  end if;
  insert into public.messages (name, email, body)
  values (save_message.name, save_message.email, save_message.body)
  returning id into new_id;
  return new_id;
end $$;

create function public.message_emailed(message uuid) returns void
language sql set search_path = '' as $$
  update public.messages set emailed_at = now() where id = message
$$;

-- Skips the last ten minutes: those may be on their way right now.
create function public.messages_to_email() returns table (id uuid, name text, email text, body text)
language sql stable set search_path = '' as $$
  select m.id, m.name, m.email, m.body from public.messages m
  where m.emailed_at is null and m.received_at < now() - interval '10 minutes'
  order by m.received_at limit 20
$$;

create or replace function public.clean_up() returns void
language sql set search_path = '' as $$
  delete from public.attempts where at < now() - interval '1 day';
  delete from public.messages where received_at < now() - interval '12 months';
$$;

revoke execute on function
  public.save_message(text, text, text, text),
  public.message_emailed(uuid),
  public.messages_to_email()
from public, anon, authenticated;
grant execute on function
  public.save_message(text, text, text, text),
  public.message_emailed(uuid),
  public.messages_to_email()
to service_role;
