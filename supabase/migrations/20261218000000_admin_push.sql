-- A notification on the admins' phones for every new reservation. Run this once in the SQL Editor, then deploy the Edge Function
-- supabase/functions/admin-push (name admin-push). Until a phone has turned notifications on, nothing is sent.
-- Switch off: drop trigger push_new_reservation on public.reservations;
create extension if not exists pg_net;
create schema if not exists private;

-- one row: the key pair that signs the notifications (made by the function) and the password between the database and the function
create table if not exists public.admin_push_key (
  id boolean primary key default true check (id),
  hook uuid not null default gen_random_uuid(),
  public_key text,
  private_key jsonb
);
insert into public.admin_push_key default values on conflict do nothing;
alter table public.admin_push_key enable row level security; -- no policies: only the function and the trigger can read it
revoke all on public.admin_push_key from anon, authenticated;
grant all on public.admin_push_key to service_role;

-- phones and computers that turned notifications on
create table if not exists public.admin_devices (
  endpoint text primary key check (endpoint like 'https://%' and length(endpoint) < 2000),
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_devices enable row level security;
revoke all on public.admin_devices from anon, authenticated;
grant select, insert, update, delete on public.admin_devices to authenticated;
grant all on public.admin_devices to service_role;
drop policy if exists "admins manage their devices" on public.admin_devices;
create policy "admins manage their devices" on public.admin_devices for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()) and user_id = (select auth.uid()));

create or replace function private.push_new_reservation() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_message jsonb;
begin
  if not exists (select 1 from public.admin_devices) then return null; end if;

  select jsonb_build_object(
    'title', 'New booking: ' || t.name,
    'body', new.name || ', ' || new.travellers || case when new.travellers = 1 then ' traveller' else ' travellers' end || ', '
      || to_char(d.departs_on, 'FMDD Mon') || coalesce(', ' || to_char(new.total_egp, 'FM999,999,999') || ' EGP', ''),
    'tag', new.id,
    'count', (select count(*) from public.reservations where status = 'new'))
  into v_message
  from public.departures d
  join public.trip_options o on o.id = d.option_id
  join public.trips t on t.id = o.trip_id
  where d.id = new.departure_id;

  -- queued, and sent in the background only after the booking is committed
  perform net.http_post(
    url := 'https://cuqqpoyohgrzsdqrumqf.supabase.co/functions/v1/admin-push',
    body := v_message,
    headers := jsonb_build_object('Content-Type', 'application/json',
      'Authorization', 'Bearer sb_publishable_FAf1Px5UakQIRb0HcMNEjA_sVSm4JEY', -- the public key of the site
      'x-hook', (select k.hook from public.admin_push_key k)),
    timeout_milliseconds := 15000);
  return null;
exception when others then -- an alert problem must never cost a booking
  raise warning 'Push alert failed: %', sqlstate;
  return null;
end $$;
revoke all on function private.push_new_reservation from public, anon, authenticated;

drop trigger if exists push_new_reservation on public.reservations;
create trigger push_new_reservation after insert on public.reservations
  for each row execute function private.push_new_reservation();
