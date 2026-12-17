-- A Telegram message for every new reservation. Does nothing until a bot is connected, once, in the SQL Editor:
--   select private.connect_telegram('BOT TOKEN FROM @BotFather');
-- (send the bot any message first, or add it to the group that should get the alerts). Run it again to change bot or chat.
-- Switch off: delete from vault.secrets where name in ('telegram_bot_token', 'telegram_chat_id');
-- The token and chat id are kept encrypted in Supabase Vault. Nothing here can be called from the website.
create extension if not exists pg_net;
create extension if not exists http with schema extensions;
create extension if not exists supabase_vault;

create schema if not exists private;

create or replace function private.notify_reservation() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_token text;
  v_chat text;
  v_text text;
begin
  select decrypted_secret into v_token from vault.decrypted_secrets where name = 'telegram_bot_token';
  select decrypted_secret into v_chat from vault.decrypted_secrets where name = 'telegram_chat_id';
  if v_token is null or v_chat is null then return null; end if;

  select concat_ws(E'\n',
    'New booking: ' || t.name,
    '',
    'Date: ' || to_char(d.departs_on, 'FMDD Mon YYYY') || ' (' || o.label || ')',
    'Package: ' || p.name,
    'Travellers: ' || new.travellers,
    'Total: ' || coalesce(to_char(new.total_egp, 'FM999,999,999') || ' EGP', 'on request'),
    '',
    'Name: ' || new.name,
    'Phone: ' || new.phone,
    'Email: ' || new.email,
    'Notes: ' || new.notes,
    '',
    'Manage it in the admin page, Reservations.')
  into v_text
  from public.departures d
  join public.trip_options o on o.id = d.option_id
  join public.trips t on t.id = o.trip_id
  join public.packages p on p.id = new.package_id
  where d.id = new.departure_id;

  -- queued, and sent in the background only after the booking is committed
  perform net.http_post(
    url := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
    body := jsonb_build_object('chat_id', v_chat, 'text', v_text),
    timeout_milliseconds := 10000);
  return null;
exception when others then -- an alert problem must never cost a booking
  raise warning 'Telegram alert failed: %', sqlstate;
  return null;
end $$;

drop trigger if exists notify_reservation on public.reservations;
create trigger notify_reservation after insert on public.reservations
  for each row execute function private.notify_reservation();

create or replace function private.connect_telegram(token text) returns text
language plpgsql set search_path = '' as $$
declare
  v_token text := trim(token);
  v_url text;
  v_status int;
  v_body jsonb;
  v_chat jsonb;
  v_secret record;
  v_id uuid;
begin
  if v_token !~ '^[0-9]+:[A-Za-z0-9_-]{20,}$' then
    return 'NOT CONNECTED: that does not look like a bot token. Copy the whole code from BotFather.';
  end if;
  v_url := 'https://api.telegram.org/bot' || v_token;

  select r.status, r.content::jsonb into v_status, v_body from extensions.http_get(v_url || '/getUpdates') r;
  if v_status <> 200 then
    return 'NOT CONNECTED: Telegram answered "' || coalesce(v_body ->> 'description', v_status::text) || '". Check the code from BotFather.';
  end if;

  -- the chat of the latest message to the bot, or of the latest group it was added to
  select coalesce(u.value #> '{message,chat}', u.value #> '{my_chat_member,chat}') into v_chat
  from jsonb_array_elements(v_body -> 'result') with ordinality u(value, n)
  where coalesce(u.value #> '{message,chat}', u.value #> '{my_chat_member,chat}') is not null
  order by u.n desc limit 1;
  if v_chat is null then
    return 'NOT CONNECTED: the bot has no messages yet. Open your bot in Telegram, press Start, send it "hi", then run this again.';
  end if;

  select r.status into v_status from extensions.http_post(v_url || '/sendMessage',
    jsonb_build_object('chat_id', v_chat ->> 'id', 'text', 'Connected! New Infinity Vibes bookings will arrive here.')::text,
    'application/json') r;
  if v_status <> 200 then
    return 'NOT CONNECTED: the test message could not be sent. Send the bot a message and run this again.';
  end if;

  for v_secret in select * from (values ('telegram_bot_token', v_token), ('telegram_chat_id', v_chat ->> 'id')) s(name, value) loop
    select id into v_id from vault.secrets where name = v_secret.name;
    if v_id is null then perform vault.create_secret(v_secret.value, v_secret.name);
    else perform vault.update_secret(v_id, v_secret.value); end if;
  end loop;
  return 'CONNECTED to ' || coalesce(v_chat ->> 'title', concat_ws(' ', v_chat ->> 'first_name', v_chat ->> 'last_name')) || '. Check Telegram for the test message.';
end $$;

revoke all on function private.notify_reservation from public, anon, authenticated;
revoke all on function private.connect_telegram from public, anon, authenticated;
